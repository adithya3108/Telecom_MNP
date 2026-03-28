class CustomException(Exception):
    def __init__(self, message: str, status_code: int = 400):
        self.message = message
        self.status_code = status_code
        super().__init__(self.message)

class UserNotFoundException(CustomException):
    def __init__(self, message: str = "User not found"):
        super().__init__(message, 404)

class InvalidCredentialsException(CustomException):
    def __init__(self, message: str = "Invalid credentials"):
        super().__init__(message, 401)