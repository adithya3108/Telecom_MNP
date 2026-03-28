import re

def validate_mobile_number(mobile: str) -> bool:
    return re.match(r'^\d{10}$', mobile) is not None

def validate_password(password: str) -> bool:
    return len(password) >= 6