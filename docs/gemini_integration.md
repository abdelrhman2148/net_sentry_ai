# Google Gemini Integration

NetSentry AI now uses Google Gemini for its AI-powered analysis and chat features. This integration replaces the previous OpenAI implementation, offering faster and more cost-effective analysis.

## Configuration

To use the AI features, you must provide a Google Gemini API key.

1.  **Get an API Key**: Visit [Google AI Studio](https://aistudio.google.com/) to create a free API key.
2.  **Configure Environment**:
    *   Create a `.env` file in the `backend/` directory (copy from `.env.example`).
    *   Add your API key:
        ```bash
        GEMINI_API_KEY=your_api_key_here
        ```

## Features

### 1. Automated Traffic Analysis
When a PCAP file is uploaded, the backend extracts statistics (packet counts, protocol distribution, top IPs) and sends them to Gemini.
*   **Model**: `gemini-2.5-flash`
*   **Output**: A JSON object containing severity, summary, detailed analysis, and recommendations.
*   **Caching**: Analysis results are cached in-memory to prevent redundant API calls for the same file.

### 2. Interactive AI Chat
Users can ask questions about the analyzed traffic. The chat context includes the traffic statistics, allowing Gemini to provide relevant answers.
*   **Endpoint**: `/api/chat`
*   **Context**: Traffic statistics are passed along with the user's message.

## Running Tests

A test script is available to verify the full flow (Upload -> Analyze -> Chat):

```bash
cd backend
source venv/bin/activate
python test_flow.py
```

## Troubleshooting

*   **Quota Exceeded**: If you see "429 Resource Exhausted" errors, you have hit the rate limit for the free tier. Wait a minute and try again.
*   **Model Not Found**: Ensure you are using a supported model name. The current configuration uses `gemini-2.5-flash`.
*   **Authentication Error**: Check that your `GEMINI_API_KEY` is correctly set in the `.env` file and that the backend server was restarted after setting it.
