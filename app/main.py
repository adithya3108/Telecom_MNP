from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.controllers import auth_controller, port_controller, operator_controller, otp_controller, admin_controller, document_controller
from app.middleware.logging import LoggingMiddleware
from app.middleware.rate_limiter import RateLimiterMiddleware
from app.exceptions.exception_handlers import add_exception_handlers

app = FastAPI(title="MNP Management System", version="1.0.0")

# Add middleware
app.add_middleware(LoggingMiddleware)
app.add_middleware(RateLimiterMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add exception handlers
add_exception_handlers(app)

# Include routers
app.include_router(auth_controller.router, prefix="/auth", tags=["auth"])
app.include_router(port_controller.router, prefix="/port", tags=["porting"])
app.include_router(operator_controller.router, prefix="/operators", tags=["operators"])
app.include_router(otp_controller.router, prefix="/otp", tags=["otp"])
app.include_router(admin_controller.router, prefix="/admin", tags=["admin"])
app.include_router(document_controller.router, prefix="/documents", tags=["documents"])

@app.get("/")
def read_root():
    return {"message": "MNP Management System API"}