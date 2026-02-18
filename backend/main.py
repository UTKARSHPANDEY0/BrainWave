import uvicorn
from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime
import google.generativeai as genai
from PIL import Image
import io
import os
from dotenv import load_dotenv

from database import engine, get_db, Base
from models import User, Chat, Message
from schemas import UserCreate, Token, ChatCreate
from auth import get_current_user, get_current_user_optional, create_access_token, get_password_hash, verify_password, OAuth2PasswordRequestForm

# Load Environment Variables
load_dotenv()

# --- Configuration ---
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# Create Tables
Base.metadata.create_all(bind=engine)

# --- Gemini Setup ---
if GEMINI_API_KEY:
    try:
        genai.configure(api_key=GEMINI_API_KEY)
        model = genai.GenerativeModel("gemini-flash-latest", system_instruction="You are FashCo, an elite AI fashion stylist.")
    except Exception as e:
        print(f"Gemini Error: {e}")
        model = None
else:
    model = None

# --- App ---
app = FastAPI(title="StyleSense AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/register", response_model=Token)
def register(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed_password = get_password_hash(user.password)
    new_user = User(email=user.email, hashed_password=hashed_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    access_token = create_access_token(data={"sub": new_user.email})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/token", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/chats")
def get_user_chats(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    chats = db.query(Chat).filter(Chat.user_id == current_user.id).order_by(Chat.created_at.desc()).all()
    # Return structure optimized for frontend
    results = []
    for chat in chats:
        messages = db.query(Message).filter(Message.chat_id == chat.id).order_by(Message.timestamp).all()
        results.append({
            "id": chat.id,
            "title": chat.title,
            "created_at": chat.created_at,
            "messages": [{"role": m.role, "text": m.content, "image": m.image_url} for m in messages]
        })
    return results

@app.post("/chat_new")
def create_chat(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    new_chat = Chat(user_id=current_user.id, title="New Consultation")
    db.add(new_chat)
    db.commit()
    return {"id": new_chat.id}

@app.post("/chat")
async def chat_endpoint(
    request: ChatCreate, 
    current_user: User = Depends(get_current_user_optional), 
    db: Session = Depends(get_db)
):
    chat_id = None

    # If logged in, handle DB chat persistence
    if current_user:
        if not request.chat_id:
            chat = Chat(user_id=current_user.id, title=request.message[:30] + "...")
            db.add(chat)
            db.commit()
            db.refresh(chat)
            chat_id = chat.id
        else:
            chat_id = request.chat_id
            chat = db.query(Chat).filter(Chat.id == chat_id, Chat.user_id == current_user.id).first()
            if not chat:
                raise HTTPException(status_code=404, detail="Chat not found")

    # Generate AI Response
    ai_response_text = "AI currently unavailable. Please check API key."
    if model:
        try:
            # Build history context (only if logged in and have a chat)
            history_content = []
            if current_user and chat_id:
                past_messages = db.query(Message).filter(Message.chat_id == chat_id).order_by(Message.timestamp).all()
                for m in past_messages:
                    role = "user" if m.role == "user" else "model"
                    history_content.append({"role": role, "parts": [{"text": m.content}]})
            
            history_content.append({"role": "user", "parts": [{"text": request.message}]})
            
            response = model.generate_content(history_content)
            ai_response_text = response.text
        except Exception as e:
            ai_response_text = f"I'm having trouble connecting to my fashion sense. (Error: {str(e)})"

    # Save messages only if logged in
    if current_user and chat_id:
        user_msg = Message(chat_id=chat_id, role="user", content=request.message)
        db.add(user_msg)
        bot_msg = Message(chat_id=chat_id, role="bot", content=ai_response_text)
        db.add(bot_msg)
        db.commit()

    return {"response": ai_response_text, "chat_id": chat_id}

@app.post("/chat-with-image")
async def chat_with_image_endpoint(
    file: UploadFile = File(...),
    message: str = Form("Analyze this"),
    chat_id: int = Form(None),
    current_user: User = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    result_chat_id = None

    # If logged in, handle DB chat persistence
    if current_user:
        if not chat_id:
            chat = Chat(user_id=current_user.id, title="Image Analysis")
            db.add(chat)
            db.commit()
            db.refresh(chat)
            result_chat_id = chat.id
        else:
            chat = db.query(Chat).filter(Chat.id == chat_id, Chat.user_id == current_user.id).first()
            if not chat:
                raise HTTPException(status_code=404, detail="Chat not found")
            result_chat_id = chat_id

    # Process Image
    content = await file.read()
    image = Image.open(io.BytesIO(content))

    # Generate AI Response
    ai_response_text = "AI Unavailable"
    if model:
        try:
            response = model.generate_content([message, image])
            ai_response_text = response.text
        except Exception as e:
            ai_response_text = f"Error processing image: {str(e)}"

    # Save to DB only if logged in
    if current_user and result_chat_id:
        user_msg = Message(chat_id=result_chat_id, role="user", content=message, image_url="[Image Uploaded]")
        db.add(user_msg)
        bot_msg = Message(chat_id=result_chat_id, role="bot", content=ai_response_text)
        db.add(bot_msg)
        db.commit()

    return {"response": ai_response_text, "chat_id": result_chat_id}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)