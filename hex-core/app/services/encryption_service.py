"""Encryption service for hex-core."""
import hashlib
import hmac
import base64
import time
from typing import Optional
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from ..settings import settings
from ..logging_config import get_logger

logger = get_logger("hex-core.encryption")


class EncryptionService:
    """Service for encryption and hashing operations."""
    
    def __init__(self):
        self._cipher: Optional[Fernet] = None
        self._init_cipher()
    
    def _init_cipher(self):
        """Initialize encryption cipher."""
        try:
            # Use a default key if not set (for development)
            key = getattr(settings, 'ENCRYPTION_KEY', None)
            if not key:
                # Generate a default key (NOT for production!)
                key = Fernet.generate_key()
                logger.warning("Using auto-generated encryption key - not secure for production!")
            
            if isinstance(key, str):
                key = key.encode()
            
            self._cipher = Fernet(key)
        except Exception as e:
            logger.error("Failed to initialize encryption cipher", error=str(e))
            self._cipher = None
    
    def encrypt(self, data: str) -> Optional[str]:
        """Encrypt string data."""
        if not self._cipher:
            logger.error("Encryption cipher not initialized")
            return None
        
        try:
            encrypted = self._cipher.encrypt(data.encode())
            return base64.urlsafe_b64encode(encrypted).decode()
        except Exception as e:
            logger.error("Encryption error", error=str(e))
            return None
    
    def decrypt(self, encrypted_data: str) -> Optional[str]:
        """Decrypt string data."""
        if not self._cipher:
            logger.error("Encryption cipher not initialized")
            return None
        
        try:
            decoded = base64.urlsafe_b64decode(encrypted_data.encode())
            decrypted = self._cipher.decrypt(decoded)
            return decrypted.decode()
        except Exception as e:
            logger.error("Decryption error", error=str(e))
            return None
    
    @staticmethod
    def hash_password(password: str, salt: Optional[str] = None) -> tuple[str, str]:
        """Hash password with salt."""
        if salt is None:
            salt = base64.b64encode(hashlib.sha256(str(time.time()).encode()).digest()).decode()
        
        # Use PBKDF2 for password hashing
        kdf = PBKDF2HMAC(
            algorithm=hashes.SHA256(),
            length=32,
            salt=salt.encode(),
            iterations=100000,
        )
        key = base64.urlsafe_b64encode(kdf.derive(password.encode()))
        return key.decode(), salt
    
    @staticmethod
    def verify_password(password: str, hashed: str, salt: str) -> bool:
        """Verify password against hash."""
        new_hash, _ = EncryptionService.hash_password(password, salt)
        return hmac.compare_digest(new_hash, hashed)
    
    @staticmethod
    def hash_string(data: str) -> str:
        """Create SHA256 hash of string."""
        return hashlib.sha256(data.encode()).hexdigest()
    
    @staticmethod
    def create_hmac(data: str, secret: str) -> str:
        """Create HMAC signature."""
        return hmac.new(secret.encode(), data.encode(), hashlib.sha256).hexdigest()


# Global encryption instance
encryption_service = EncryptionService()

