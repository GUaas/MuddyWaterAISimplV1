import json
import requests

class LLMClient:
    def __init__(self, api_key=None, api_url=None, model=None):
        self.api_key = api_key
        self.api_url = api_url
        self.model = model

    def chat(self, messages, temperature=0.7, max_tokens=4096):
        headers = {
            'Authorization': f'Bearer {self.api_key}',
            'Content-Type': 'application/json'
        }

        data = {
            'model': self.model,
            'messages': messages,
            'temperature': temperature,
            'max_tokens': max_tokens
        }

        response = requests.post(self.api_url, headers=headers, json=data, timeout=120)
        response.raise_for_status()

        result = response.json()
        return result['choices'][0]['message']['content']

    def chat_stream(self, messages, temperature=0.7, max_tokens=4096):
        headers = {
            'Authorization': f'Bearer {self.api_key}',
            'Content-Type': 'application/json'
        }

        data = {
            'model': self.model,
            'messages': messages,
            'temperature': temperature,
            'max_tokens': max_tokens,
            'stream': True
        }

        response = requests.post(self.api_url, headers=headers, json=data, stream=True, timeout=120)

        for line in response.iter_lines():
            if line:
                line = line.decode('utf-8')
                if line.startswith('data: '):
                    if line.startswith('data: [DONE]'):
                        break
                    json_str = line[6:]
                    try:
                        chunk_data = json.loads(json_str)
                        if 'choices' in chunk_data and len(chunk_data['choices']) > 0:
                            delta = chunk_data['choices'][0].get('delta', {})
                            if 'content' in delta:
                                yield delta['content']
                    except json.JSONDecodeError:
                        continue