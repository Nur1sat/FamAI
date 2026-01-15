"""OpenAI client wrapper."""

from typing import Any, Dict, List, Optional

from loguru import logger
from openai import AsyncOpenAI

from app.core.config import settings


class OpenAIClient:
    """Thin wrapper around OpenAI SDK."""

    def __init__(
        self,
        api_key: Optional[str] = None,
        model: Optional[str] = None,
        embedding_model: str = "text-embedding-3-small",
        transcription_model: str = "gpt-4o-mini-transcribe",
    ):
        self.api_key = api_key if api_key is not None else settings.OPENAI_API_KEY
        self.model = model if model is not None else settings.OPENAI_MODEL
        self.embedding_model = embedding_model
        self.transcription_model = transcription_model

        if not self.api_key:
            self._client = None
        else:
            self._client = AsyncOpenAI(api_key=self.api_key)

    def is_configured(self) -> bool:
        return self._client is not None

    async def chat_completion(
        self,
        messages: List[Dict[str, str]],
        model: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: Optional[int] = None,
        response_format: Optional[Dict[str, str]] = None,
    ) -> str:
        """Run a chat completion and return text."""
        if not self._client:
            raise RuntimeError("OpenAI is not configured (missing OPENAI_API_KEY)")

        used_model = model or self.model
        used_max_tokens = max_tokens if max_tokens is not None else settings.OPENAI_MAX_TOKENS

        try:
            resp = await self._client.chat.completions.create(
                model=used_model,
                messages=messages,
                temperature=temperature,
                max_tokens=used_max_tokens,
                response_format=response_format,
            )
            return (resp.choices[0].message.content or "").strip()
        except Exception as e:
            logger.error(f"OpenAI chat completion failed: {e}")
            raise

    async def analyze_text(self, text: str, instructions: str) -> str:
        """Analyze text with an instruction prompt and return model output."""
        messages = [
            {"role": "system", "content": instructions},
            {"role": "user", "content": text},
        ]
        return await self.chat_completion(
            messages=messages,
            temperature=0.2,
            response_format={"type": "json_object"},
        )

    async def generate_embedding(self, text: str) -> List[float]:
        """Generate an embedding vector."""
        if not self._client:
            raise RuntimeError("OpenAI is not configured (missing OPENAI_API_KEY)")
        try:
            resp = await self._client.embeddings.create(
                model=self.embedding_model,
                input=text,
            )
            return list(resp.data[0].embedding)
        except Exception as e:
            logger.error(f"OpenAI embedding failed: {e}")
            raise

    async def voice_to_text(self, filename: str, content: bytes) -> str:
        """Transcribe audio bytes to text."""
        if not self._client:
            raise RuntimeError("OpenAI is not configured (missing OPENAI_API_KEY)")
        try:
            resp = await self._client.audio.transcriptions.create(
                model=self.transcription_model,
                file=(filename, content),
            )
            return (resp.text or "").strip()
        except Exception as e:
            logger.error(f"OpenAI transcription failed: {e}")
            raise


openai_client = OpenAIClient()

