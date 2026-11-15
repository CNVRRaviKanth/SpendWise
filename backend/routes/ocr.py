from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
import easyocr
import numpy as np
from PIL import Image
import io
import re
import os
import json
import requests
from dotenv import load_dotenv
from utils.auth import get_current_user
from models.user import User

load_dotenv()

router = APIRouter()

# Initialize EasyOCR reader (this may take a moment on first load)
reader = easyocr.Reader(['en'], gpu=False)  # Set gpu=True if you have a CUDA-enabled GPU

@router.post("")
async def process_receipt(file: UploadFile = File(...), current_user: User = Depends(get_current_user)):
    try:
        # Read image
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))
        
        # Extract text using EasyOCR
        # Convert PIL image to numpy array for EasyOCR
        image_np = np.array(image)
        results = reader.readtext(image_np)
        
        # Group results into lines based on y-coordinates
        # This helps the parser identify items and their corresponding prices on the same line
        results.sort(key=lambda x: x[0][0][1])  # Sort by top-left y coordinate
        
        grouped_lines = []
        if results:
            current_line = [results[0]]
            for i in range(1, len(results)):
                prev_bbox = current_line[-1][0]
                curr_bbox = results[i][0]
                
                # Calculate height of the previous box to determine a threshold
                prev_height = prev_bbox[2][1] - prev_bbox[0][1]
                threshold = prev_height * 0.5  # 50% of height as threshold
                
                # If the y-coordinate difference is within threshold, it's the same line
                if abs(curr_bbox[0][1] - prev_bbox[0][1]) < threshold:
                    current_line.append(results[i])
                else:
                    # Sort words in the completed line by x-coordinate
                    current_line.sort(key=lambda x: x[0][0][0])
                    grouped_lines.append(" ".join([w[1] for w in current_line]))
                    current_line = [results[i]]
            
            # Add the last line
            current_line.sort(key=lambda x: x[0][0][0])
            grouped_lines.append(" ".join([w[1] for w in current_line]))
            
        ocr_text = "\n".join(grouped_lines)
        
        extracted_amount = None
        extracted_merchant = None
        extracted_items = []

        # 1. Groq LLM Parsing (Primary)
        api_key = os.environ.get("GROQ_API_KEY")
        if api_key and api_key != "your_groq_api_key_here":
            try:
                headers = {
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json"
                }
                
                payload = {
                    "model": "llama-3.1-8b-instant",
                    "messages": [
                        {
                            "role": "system", 
                            "content": (
                                "You are a professional receipt parser. Analyze the OCR text and extract:\n"
                                "1. 'merchant': The store name.\n"
                                "2. 'amount': The grand total.\n"
                                "3. 'items': An array of objects, each with 'name' and 'price'.\n"
                                "Respond ONLY with a valid JSON object. Example:\n"
                                "{\"merchant\": \"Walmart\", \"amount\": 120.50, \"items\": [{\"name\": \"Milk\", \"price\": 4.50}, {\"name\": \"Bread\", \"price\": 3.00}]}"
                            )
                        },
                        {"role": "user", "content": ocr_text}
                    ],
                    "temperature": 0.1,
                    "response_format": {"type": "json_object"}
                }

                response = requests.post(
                    "https://api.groq.com/openai/v1/chat/completions",
                    headers=headers,
                    json=payload,
                    timeout=10
                )
                
                if response.status_code == 200:
                    data = response.json()
                    reply = data["choices"][0]["message"]["content"].strip()
                    parsed_json = json.loads(reply)
                    raw_amount = str(parsed_json.get("amount", ""))
                    # Clean amount: remove currency symbols and other non-numeric chars
                    extracted_amount = re.sub(r'[^\d\.]', '', raw_amount.replace(',', ''))
                    extracted_merchant = parsed_json.get("merchant", "")
                    extracted_items = parsed_json.get("items", [])
            except Exception as e:
                print("Groq parsing failed, falling back to local logic:", e)

        # 2. Smart Local Parsing Logic (Fallback)
        if not extracted_amount or not extracted_merchant:
            lines = [line.strip() for line in ocr_text.split('\n') if line.strip()]
            
            # Merchant Extraction
            if not extracted_merchant and len(lines) > 0:
                for line in lines[:3]:
                    if len(line) > 3 and not re.search(r'(tax|bill|receipt|date|time|gst)', line, re.IGNORECASE):
                        extracted_merchant = line
                        break
            
            # Amount & Items Extraction
            found_items = []
            for i, line in enumerate(lines):
                # Relaxed item matching: look for text followed by a number with decimal
                item_match = re.search(r'(.+?)\s+[\d\,]+\.\d{2}', line)
                if item_match and not any(k in line.lower() for k in ['total', 'net', 'due', 'amount', 'tax', 'gst', 'subtotal']):
                    item_name = item_match.group(1).strip()
                    item_price_match = re.search(r'[\d\,]+\.\d{2}', line)
                    if item_price_match:
                        found_items.append({"name": item_name, "price": item_price_match.group(0)})

                # Robust amount extraction
                if not extracted_amount and re.search(r'(total|net|amount|due|pay|grand|sum|balance|payable)', line, re.IGNORECASE):
                    # 1. Look for numbers on the SAME line
                    amounts = re.findall(r'[\d\,]+\.\d{2}', line)
                    if amounts:
                        extracted_amount = amounts[-1].replace(',', '')
                    else:
                        # 2. If no amount on same line, check the NEXT line (common in some layouts)
                        if i + 1 < len(lines):
                            next_line = lines[i+1]
                            next_amounts = re.findall(r'[\d\,]+\.\d{2}', next_line)
                            if next_amounts:
                                extracted_amount = next_amounts[0].replace(',', '') # Take first amount on next line
                        
                    if not extracted_amount:
                        # 3. Fallback to any number at the end of the line
                        amounts = re.findall(r'\d+', line)
                        if amounts:
                            extracted_amount = amounts[-1]
            
            if not extracted_items:
                extracted_items = found_items
                
            if not extracted_amount:
                # Last resort: find the largest number in the entire text (usually the total)
                all_amounts = re.findall(r'[\d\,]+\.\d{2}', ocr_text)
                if all_amounts:
                    try:
                        valid_prices = [float(a.replace(',', '')) for a in all_amounts if float(a.replace(',', '')) < 1000000]
                        if valid_prices: extracted_amount = str(max(valid_prices))
                    except: pass

        # 3. Final Result Handling
        if not extracted_merchant and not extracted_amount:
            return {
                "success": False,
                "error": "OCR extraction failed. Both AI and local parsing were unable to recognize the bill details. Please ensure the image is clear and well-lit.",
                "raw_text": ocr_text
            }
        
        return {
            "success": True,
            "raw_text": ocr_text,
            "extracted": {
                "amount": extracted_amount,
                "merchant": extracted_merchant,
                "items": extracted_items
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
