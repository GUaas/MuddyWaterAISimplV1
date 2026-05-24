# MuddyWaterAI Chinese Text Simplification System

A Chinese text simplification system based on fine-tuned BART model, supporting streaming output, with Flask backend and React frontend.

## Model Introduction

### Core Architecture

MuddyWaterAI uses a fine-tuned **BART (Bidirectional and Auto-Regressive Transformers)** model, optimized specifically for Chinese text simplification tasks.

| Parameter               | Configuration                       |
| ----------------------- | ----------------------------------- |
| Architecture            | Encoder-Decoder (BART-base)         |
| Parameters              | \~140M                              |
| Vocabulary Size         | 51,271 tokens                       |
| Max Position Embeddings | 1024                                |
| Training Data           | Chinese original → simplified pairs |

### Model Principles

BART is a sequence-to-sequence (Seq2Seq) model with attention mechanism:

- **Encoder**: Bi-directionally understands input text, capturing context information
- **Decoder**: Autoregressively generates simplified text

Training objective: Given complex Chinese text, generate its simplified version.

### Smart Sentence Splitting Algorithm

The system includes intelligent text chunking strategy:

1. **Sentence Splitting**: Split input text into complete sentences
2. **Length Control**: Each chunk up to 256 characters
3. **Semantic Boundaries**: Split long sentences at punctuation (commas, semicolons)
4. **Independent Processing**: Simplify each chunk independently and merge results

### Model Performance

![Model Performance Comparison](7eecd205383cafdfb7a974c9651e87a.png)

### Demo Preview

![Demo Preview](4c39d226124dae0261339748ef3314c.jpg)

### Model Files

```
MuddyWaterAISimplify/simplify_256/simpl_best_model/
├── config.json              # Model configuration
├── model.safetensors        # Model weights
├── tokenizer.json           # Tokenizer
├── vocab.txt                # Vocabulary
├── tokenizer_config.json    # Tokenizer configuration
├── special_tokens_map.json  # Special tokens mapping
└── generation_config.json   # Generation configuration
```

***

## Quick Deployment

### Backend Deployment

```bash
# 1. Navigate to backend directory
cd MuddyWaterAISimplify

# 2. Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# 3. Install dependencies
pip install flask flask-cors flask-sqlalchemy flask-jwt-extended pymysql bcrypt transformers torch

# 4. Configure database (app/config/config.py)
SQLALCHEMY_DATABASE_URI = 'mysql+pymysql://user:password@localhost:3306/jianyan?charset=utf8mb4'
SECRET_KEY = 'your-secret-key'
JWT_SECRET_KEY = 'your-jwt-secret-key'

# 5. Initialize database
mysql -u root -p < jianyan.sql

# 6. Start service
python run.py
```

Service runs at `http://localhost:5000`

### Frontend Deployment

```bash
# 1. Navigate to frontend directory
cd MuddyWaterAI-jianyan

# 2. Install dependencies
npm install

# 3. Production build
npm run build

# 4. Start development server
npm run dev
```

***

## Project Structure

```
MuddyWaterAI-simpl/
├── MuddyWaterAISimplify/          # Backend (Flask)
│   ├── app/
│   │   ├── api/                   # API routes
│   │   ├── models/                # Database models
│   │   ├── utils/                 # Utilities
│   │   └── config/                # Configuration
│   ├── simplify_256/              # Fine-tuned model
│   │   └── simpl_best_model/      # BART simplification model
│   └── run.py                     # Entry point
│
└── MuddyWaterAI-jianyan/          # Frontend (React + TypeScript)
    ├── client/                    # React application
    └── server/                    # Express server
```

***

## Tech Stack

| Layer    | Technology                   |
| -------- | ---------------------------- |
| Model    | BART (PyTorch, Transformers) |
| Backend  | Flask, SQLAlchemy, MySQL     |
| Frontend | React, TypeScript, Vite      |

***

## License

MIT License
