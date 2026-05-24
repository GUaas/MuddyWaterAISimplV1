# MuddyWaterAI Text Simplification

A Chinese text simplification system based on fine-tuned BART model, with a Flask backend and React frontend.

## Features

- **Text Simplification**: Reduce complexity of Chinese text using AI
- **Streaming Response**: Real-time streaming output for better UX
- **User Authentication**: JWT-based authentication system
- **History Management**: Save and manage simplification history
- **PDF Export**: Generate PDF reports from simplified content
- **RESTful API**: Complete API for integration

## Architecture

```
MuddyWaterAI-simpl/
├── MuddyWaterAISimplify/          # Backend (Flask)
│   ├── app/
│   │   ├── api/                   # API routes
│   │   │   ├── auth/              # Authentication
│   │   │   ├── text/              # Text simplification
│   │   │   ├── history/           # History management
│   │   │   ├── export/            # PDF export
│   │   │   └── user/              # User management
│   │   ├── models/                # Database models
│   │   ├── utils/                 # Utilities
│   │   │   ├── text_simplifier.py # Core simplification logic
│   │   │   └── llm_client.py       # LLM integration
│   │   └── config/                # Configuration
│   ├── simplify_256/              # Fine-tuned model
│   │   └── simpl_best_model/      # BART-based simplification model
│   └── run.py                     # Application entry point
│
└── MuddyWaterAI-jianyan/          # Frontend (React + TypeScript)
    ├── client/                    # React application
    └── server/                    # Express server (optional)
```

## Tech Stack

### Backend
- **Flask** - Python web framework
- **SQLAlchemy** - ORM
- **MySQL** - Database
- **PyTorch** - Deep learning inference
- **Transformers** - Hugging Face transformers library

### Frontend
- **React** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool

### Model
- **BART** (Bidirectional and Auto-Regressive Transformers) - Fine-tuned for Chinese text simplification

## Installation

### Prerequisites
- Python 3.8+
- MySQL 5.7+
- Node.js 16+ (for frontend)
- PyTorch with CUDA support (recommended for GPU acceleration)

### Backend Setup

1. Clone the repository
```bash
git clone https://github.com/your-repo/MuddyWaterAI-simpl.git
cd MuddyWaterAI-simpl
```

2. Create virtual environment
```bash
cd MuddyWaterAISimplify
python -m venv venv
source venv/bin/activate  # Linux/Mac
# or
venv\Scripts\activate     # Windows
```

3. Install Python dependencies
```bash
pip install flask flask-cors flask-sqlalchemy flask-jwt-extended pymysql bcrypt transformers torch
```

4. Configure database
```sql
# Create database
mysql -u root -p < jianyan.sql
```

5. Update configuration in `app/config/config.py`
```python
SQLALCHEMY_DATABASE_URI = 'mysql+pymysql://user:password@localhost:3306/jianyan?charset=utf8mb4'
SECRET_KEY = 'your-secret-key'
JWT_SECRET_KEY = 'your-jwt-secret-key'
```

6. Run the backend
```bash
python run.py
```

The server will start at `http://localhost:5000`

### Frontend Setup

1. Install Node.js dependencies
```bash
cd MuddyWaterAI-jianyan
npm install
```

2. Build and run
```bash
npm run build
# or for development
npm run dev
```

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Get current user |

### Text Simplification
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/text/simplify` | Simplify text (streaming) |

### History
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/history` | Get user history |
| GET | `/api/history/<id>` | Get specific record |
| DELETE | `/api/history/<id>` | Delete record |

### Export
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/export/pdf` | Export to PDF |

## Usage Example

### Simplify Text via API

```bash
curl -X POST http://localhost:5000/api/text/simplify \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"text": "这是一个复杂的文本，需要进行简化处理以提高可读性"}'
```

### Using Python Client

```python
import requests

response = requests.post(
    'http://localhost:5000/api/text/simplify',
    json={'text': '要简化的文本'},
    headers={'Authorization': f'Bearer {token}'}
)

for line in response.iter_lines():
    if line:
        data = json.loads(line.decode('utf-8').replace('data: ', ''))
        print(data.get('chunk', ''), end='')
        if data.get('done'):
            break
```

## Model Details

The text simplification model is based on BART (Bidirectional and Auto-Regressive Transformers):

- **Architecture**: Encoder-Decoder (BART-base)
- **Parameters**: ~140M
- **Vocabulary Size**: 51,271 tokens
- **Max Position Embeddings**: 1024
- **Training Data**: Chinese text pairs (original → simplified)

### Smart Splitting Algorithm

The system includes intelligent text chunking:
1. Split text into complete sentences
2. Combine sentences up to 256 characters
3. For longer sentences, split at phrase boundaries (commas, semicolons)
4. Process each chunk independently and merge results

## Development

### Project Structure

```
app/
├── api/              # API blueprints
├── models/           # SQLAlchemy models
├── utils/            # Business logic
│   ├── text_simplifier.py
│   ├── llm_client.py
│   └── auth.py
└── config/           # Configuration
```

### Adding New Features

1. Create new model in `app/models/`
2. Add API routes in `app/api/`
3. Register blueprint in `app/__init__.py`

## License

MIT License

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
