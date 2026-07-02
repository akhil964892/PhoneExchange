# from fastapi import FastAPI, APIRouter, HTTPException, Depends
# from fastapi.security import OAuth2PasswordBearer
# from dotenv import load_dotenv
# from starlette.middleware.cors import CORSMiddleware
# from motor.motor_asyncio import AsyncIOMotorClient
# from jose import JWTError, jwt
# import bcrypt as _bcrypt
# import os
# import logging
# from pathlib import Path
# from pydantic import BaseModel, Field, ConfigDict
# from typing import List, Optional, Dict, Any
# import uuid
# from datetime import datetime, timezone, timedelta


# ROOT_DIR = Path(__file__).parent
# load_dotenv(ROOT_DIR / '.env')

# mongo_url = os.environ['MONGO_URL']
# client = AsyncIOMotorClient(mongo_url)
# db = client[os.environ['DB_NAME']]

# app = FastAPI()
# api_router = APIRouter(prefix="/api")

# # ============ AUTH CONFIG ============

# oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login", auto_error=False)

# JWT_SECRET = os.environ.get("JWT_SECRET", "phonexchange_super_secret_key_change_in_production")
# JWT_ALGORITHM = "HS256"
# JWT_EXPIRE_DAYS = 7


# def hash_password(password: str) -> str:
#     return _bcrypt.hashpw(password.encode("utf-8"), _bcrypt.gensalt()).decode("utf-8")


# def verify_password(plain: str, hashed: str) -> bool:
#     return _bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))


# def create_token(data: dict) -> str:
#     to_encode = data.copy()
#     expire = datetime.now(timezone.utc) + timedelta(days=JWT_EXPIRE_DAYS)
#     to_encode.update({"exp": expire})
#     return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)


# async def get_current_user(token: str = Depends(oauth2_scheme)) -> Optional[dict]:
#     if not token:
#         return None
#     try:
#         payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
#         user_id: str = payload.get("sub")
#         if not user_id:
#             return None
#         user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
#         return user
#     except JWTError:
#         return None


# async def require_auth(current_user: Optional[dict] = Depends(get_current_user)):
#     if not current_user:
#         raise HTTPException(status_code=401, detail="Not authenticated")
#     return current_user


# async def require_admin(current_user: dict = Depends(require_auth)):
#     if current_user.get("role") != "admin":
#         raise HTTPException(status_code=403, detail="Admin access required")
#     return current_user


# # ============ MODELS ============

# class Brand(BaseModel):
#     model_config = ConfigDict(extra="ignore")
#     id: str
#     name: str
#     logo: str


# class PhoneModel(BaseModel):
#     model_config = ConfigDict(extra="ignore")
#     id: str
#     brand_id: str
#     name: str
#     base_price: int
#     image: str


# class Question(BaseModel):
#     model_config = ConfigDict(extra="ignore")
#     id: str
#     text: str
#     category: str
#     deduction_percentage: float
#     is_blocking: bool
#     yes_deducts: bool


# class PriceCalculationRequest(BaseModel):
#     model_id: str
#     answers: Dict[str, bool]


# class PriceCalculationResponse(BaseModel):
#     model_config = ConfigDict(extra="ignore")
#     base_price: int
#     final_price: int
#     deductions: List[Dict[str, Any]]
#     is_blocked: bool
#     block_reason: Optional[str] = None


# class PhoneForSale(BaseModel):
#     model_config = ConfigDict(extra="ignore")
#     id: str
#     brand: str
#     model: str
#     price: int
#     condition: str
#     image: str
#     description: str
#     specs: Dict[str, str]
#     in_stock: bool


# class LeadSubmission(BaseModel):
#     name: str
#     phone: str
#     area: str
#     preferred_time: str
#     phone_model: Optional[str] = None
#     offered_price: Optional[int] = None
#     remarks: Optional[str] = None
#     lead_type: str
#     address: Optional[str] = None


# class LeadResponse(BaseModel):
#     model_config = ConfigDict(extra="ignore")
#     id: str
#     name: str
#     phone: str
#     area: str
#     lead_type: str
#     created_at: str


# # ============ AUTH MODELS ============

# class UserCreate(BaseModel):
#     name: str
#     email: str
#     phone: str
#     password: str


# class UserLogin(BaseModel):
#     email: str
#     password: str


# class UserResponse(BaseModel):
#     model_config = ConfigDict(extra="ignore")
#     id: str
#     name: str
#     email: str
#     phone: str
#     role: str


# class Token(BaseModel):
#     access_token: str
#     token_type: str
#     user: UserResponse


# class UpdateLeadStatus(BaseModel):
#     # Admin statuses: pending | in_progress | completed | cancelled
#     status: str


# class UpdateDeliveryStatus(BaseModel):
#     # Customer delivery confirmation: delivered | received_in_store
#     delivery_status: str


# class UpdatePrice(BaseModel):
#     base_price: int


# # ============ PUBLIC ROUTES ============

# @api_router.get("/")
# async def root():
#     return {"message": "PhoneXchange Patna API"}


# @api_router.get("/brands", response_model=List[Brand])
# async def get_brands():
#     brands = await db.brands.find({}, {"_id": 0}).to_list(100)
#     return brands


# @api_router.get("/models/{brand_id}", response_model=List[PhoneModel])
# async def get_models(brand_id: str):
#     models = await db.phone_models.find({"brand_id": brand_id}, {"_id": 0}).to_list(100)
#     return models


# @api_router.get("/questions", response_model=List[Question])
# async def get_questions():
#     questions = await db.questions.find({}, {"_id": 0}).to_list(100)
#     return questions


# @api_router.post("/calculate-price", response_model=PriceCalculationResponse)
# async def calculate_price(request: PriceCalculationRequest):
#     phone_model = await db.phone_models.find_one({"id": request.model_id}, {"_id": 0})
#     if not phone_model:
#         raise HTTPException(status_code=404, detail="Phone model not found")

#     base_price = phone_model["base_price"]
#     questions = await db.questions.find({}, {"_id": 0}).to_list(100)

#     deductions = []
#     total_deduction_percentage = 0
#     is_blocked = False
#     block_reason = None

#     for question in questions:
#         answer = request.answers.get(question["id"], False)
#         if question["is_blocking"]:
#             if (question["yes_deducts"] and answer) or (not question["yes_deducts"] and not answer):
#                 is_blocked = True
#                 block_reason = question["text"]
#                 break
#         if question["yes_deducts"] and answer:
#             deductions.append({"question": question["text"], "percentage": question["deduction_percentage"]})
#             total_deduction_percentage += question["deduction_percentage"]
#         elif not question["yes_deducts"] and not answer:
#             deductions.append({"question": question["text"], "percentage": question["deduction_percentage"]})
#             total_deduction_percentage += question["deduction_percentage"]

#     final_price = 0 if is_blocked else int(base_price * (1 - total_deduction_percentage / 100))

#     return PriceCalculationResponse(
#         base_price=base_price, final_price=final_price,
#         deductions=deductions, is_blocked=is_blocked, block_reason=block_reason
#     )


# @api_router.get("/phones-for-sale", response_model=List[PhoneForSale])
# async def get_phones_for_sale(brand: Optional[str] = None, min_price: Optional[int] = None, max_price: Optional[int] = None):
#     query = {"in_stock": True}
#     if brand:
#         query["brand"] = brand
#     if min_price is not None or max_price is not None:
#         query["price"] = {}
#         if min_price is not None:
#             query["price"]["$gte"] = min_price
#         if max_price is not None:
#             query["price"]["$lte"] = max_price
#     phones = await db.phones_for_sale.find(query, {"_id": 0}).to_list(100)
#     return phones


# @api_router.get("/phones-for-sale/{phone_id}", response_model=PhoneForSale)
# async def get_phone_detail(phone_id: str):
#     phone = await db.phones_for_sale.find_one({"id": phone_id}, {"_id": 0})
#     if not phone:
#         raise HTTPException(status_code=404, detail="Phone not found")
#     return phone


# @api_router.post("/submit-lead", response_model=LeadResponse)
# async def submit_lead(lead: LeadSubmission, current_user: Optional[dict] = Depends(get_current_user)):
#     lead_id = str(uuid.uuid4())
#     created_at = datetime.now(timezone.utc).isoformat()

#     lead_doc = {
#         "id": lead_id,
#         "name": lead.name,
#         "phone": lead.phone,
#         "area": lead.area,
#         "preferred_time": lead.preferred_time,
#         "phone_model": lead.phone_model,
#         "offered_price": lead.offered_price,
#         "remarks": lead.remarks,
#         "lead_type": lead.lead_type,
#         "address": lead.address,
#         "status": "pending",
#         "delivery_status": None,
#         "created_at": created_at,
#         "user_id": current_user["id"] if current_user else None,
#     }

#     await db.leads.insert_one(lead_doc)
#     return LeadResponse(id=lead_id, name=lead.name, phone=lead.phone,
#                         area=lead.area, lead_type=lead.lead_type, created_at=created_at)


# # ============ AUTH ROUTES ============

# @api_router.post("/auth/signup", response_model=Token)
# async def signup(user_data: UserCreate):
#     existing = await db.users.find_one({"email": user_data.email.lower()})
#     if existing:
#         raise HTTPException(status_code=400, detail="Email already registered")

#     user_id = str(uuid.uuid4())
#     user_doc = {
#         "id": user_id,
#         "name": user_data.name.strip(),
#         "email": user_data.email.lower().strip(),
#         "phone": user_data.phone.strip(),
#         "password": hash_password(user_data.password),
#         "role": "customer",
#         "created_at": datetime.now(timezone.utc).isoformat(),
#     }
#     await db.users.insert_one(user_doc)
#     token = create_token({"sub": user_id, "role": "customer"})
#     return Token(
#         access_token=token, token_type="bearer",
#         user=UserResponse(id=user_id, name=user_doc["name"], email=user_doc["email"],
#                           phone=user_doc["phone"], role="customer")
#     )


# @api_router.post("/auth/login", response_model=Token)
# async def login(credentials: UserLogin):
#     user = await db.users.find_one({"email": credentials.email.lower().strip()})
#     if not user or not verify_password(credentials.password, user["password"]):
#         raise HTTPException(status_code=401, detail="Invalid email or password")
#     token = create_token({"sub": user["id"], "role": user["role"]})
#     return Token(
#         access_token=token, token_type="bearer",
#         user=UserResponse(id=user["id"], name=user["name"], email=user["email"],
#                           phone=user["phone"], role=user["role"])
#     )


# @api_router.get("/auth/me", response_model=UserResponse)
# async def get_me(current_user: dict = Depends(require_auth)):
#     return UserResponse(**current_user)


# # ============ CUSTOMER ROUTES ============

# @api_router.get("/my/bookings")
# async def get_my_bookings(current_user: dict = Depends(require_auth)):
#     user_phone = current_user.get("phone")
#     user_id = current_user.get("id")
#     bookings = await db.leads.find(
#         {"$or": [{"user_id": user_id}, {"phone": user_phone}]},
#         {"_id": 0}
#     ).sort("created_at", -1).to_list(200)
#     return bookings


# @api_router.patch("/my/bookings/{lead_id}/delivery")
# async def customer_update_delivery(
#     lead_id: str,
#     body: UpdateDeliveryStatus,
#     current_user: dict = Depends(require_auth)
# ):
#     """Customer confirms how they received their repaired phone."""
#     valid = ["delivered", "received_in_store"]
#     if body.delivery_status not in valid:
#         raise HTTPException(status_code=400, detail=f"delivery_status must be one of {valid}")

#     # Verify this booking belongs to the customer
#     lead = await db.leads.find_one({"id": lead_id})
#     if not lead:
#         raise HTTPException(status_code=404, detail="Booking not found")

#     user_owns = (lead.get("user_id") == current_user["id"] or
#                  lead.get("phone") == current_user["phone"])
#     if not user_owns:
#         raise HTTPException(status_code=403, detail="Not your booking")

#     if lead.get("status") != "completed":
#         raise HTTPException(status_code=400, detail="Can only confirm delivery after repair is completed")

#     await db.leads.update_one(
#         {"id": lead_id},
#         {"$set": {
#             "delivery_status": body.delivery_status,
#             "delivery_confirmed_at": datetime.now(timezone.utc).isoformat()
#         }}
#     )
#     return {"success": True, "delivery_status": body.delivery_status}


# # ============ ADMIN ROUTES ============

# @api_router.get("/admin/stats")
# async def admin_stats(current_user: dict = Depends(require_admin)):
#     total     = await db.leads.count_documents({})
#     repair    = await db.leads.count_documents({"lead_type": "repair"})
#     sell      = await db.leads.count_documents({"lead_type": "sell"})
#     buy       = await db.leads.count_documents({"lead_type": "buy"})
#     pending   = await db.leads.count_documents({"status": "pending"})
#     completed = await db.leads.count_documents({"status": "completed"})
#     delivered = await db.leads.count_documents({"delivery_status": {"$in": ["delivered", "received_in_store"]}})
#     customers = await db.users.count_documents({"role": "customer"})
#     return {
#         "total_leads": total,
#         "repair_leads": repair,
#         "sell_leads": sell,
#         "buy_leads": buy,
#         "pending": pending,
#         "completed": completed,
#         "delivered": delivered,
#         "total_customers": customers,
#     }


# @api_router.get("/admin/leads")
# async def admin_get_leads(
#     lead_type: Optional[str] = None,
#     status: Optional[str] = None,
#     current_user: dict = Depends(require_admin)
# ):
#     query = {}
#     if lead_type:
#         query["lead_type"] = lead_type
#     if status:
#         query["status"] = status
#     leads = await db.leads.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
#     return leads


# @api_router.patch("/admin/leads/{lead_id}/status")
# async def admin_update_lead_status(
#     lead_id: str,
#     body: UpdateLeadStatus,
#     current_user: dict = Depends(require_admin)
# ):
#     valid_statuses = ["pending", "order_received", "picked_up", "under_repair", "ready", "completed", "cancelled"]
#     if body.status not in valid_statuses:
#         raise HTTPException(status_code=400, detail=f"Status must be one of {valid_statuses}")

#     result = await db.leads.update_one(
#         {"id": lead_id},
#         {"$set": {"status": body.status, "updated_at": datetime.now(timezone.utc).isoformat()}}
#     )
#     if result.matched_count == 0:
#         raise HTTPException(status_code=404, detail="Lead not found")
#     return {"success": True, "status": body.status}


# @api_router.get("/admin/customers")
# async def admin_get_customers(current_user: dict = Depends(require_admin)):
#     customers = await db.users.find({"role": "customer"}, {"_id": 0, "password": 0}).sort("created_at", -1).to_list(500)
#     return customers


# # ============ ADMIN PRICE MANAGEMENT ============

# @api_router.get("/admin/prices")
# async def admin_get_prices(current_user: dict = Depends(require_admin)):
#     """Returns all phone models with brand info for price management."""
#     models = await db.phone_models.find({}, {"_id": 0}).to_list(500)
#     brands = await db.brands.find({}, {"_id": 0}).to_list(100)
#     brand_map = {b["id"]: b["name"] for b in brands}
#     for m in models:
#         m["brand_name"] = brand_map.get(m["brand_id"], m["brand_id"])
#     return models


# @api_router.patch("/admin/prices/{model_id}")
# async def admin_update_price(
#     model_id: str,
#     body: UpdatePrice,
#     current_user: dict = Depends(require_admin)
# ):
#     if body.base_price <= 0:
#         raise HTTPException(status_code=400, detail="Price must be greater than 0")

#     result = await db.phone_models.update_one(
#         {"id": model_id},
#         {"$set": {"base_price": body.base_price, "updated_at": datetime.now(timezone.utc).isoformat()}}
#     )
#     if result.matched_count == 0:
#         raise HTTPException(status_code=404, detail="Model not found")
#     return {"success": True, "model_id": model_id, "base_price": body.base_price}


# @api_router.post("/admin/prices")
# async def admin_add_model(
#     model: dict,
#     current_user: dict = Depends(require_admin)
# ):
#     """Add a new phone model."""
#     model["id"] = str(uuid.uuid4())
#     model["created_at"] = datetime.now(timezone.utc).isoformat()
#     await db.phone_models.insert_one(model)
#     model.pop("_id", None)
#     return model



# # ============ REPAIR COST ENDPOINTS ============

# DEFAULT_COMPONENTS = [
#     "Screen Replacement",
#     "Battery Replacement",
#     "Charging Port",
#     "Back Panel",
#     "Camera Glass",
#     "Front Camera",
#     "Rear Camera",
#     "Speaker",
#     "Microphone",
#     "Motherboard",
#     "SIM Tray",
#     "Volume Buttons",
#     "Power Button",
#     "Fingerprint Sensor",
#     "Water Damage Treatment",
# ]


# class UpdateRepairCost(BaseModel):
#     component: str
#     cost: int


# class AddRepairComponent(BaseModel):
#     component: str
#     cost: int


# @api_router.get("/admin/repair-costs")
# async def admin_get_repair_costs(current_user: dict = Depends(require_admin)):
#     models = await db.phone_models.find({}, {"_id": 0}).to_list(500)
#     brands = await db.brands.find({}, {"_id": 0}).to_list(100)
#     brand_map = {b["id"]: b["name"] for b in brands}
#     result = []
#     for m in models:
#         existing = await db.repair_costs.find_one({"model_id": m["id"]}, {"_id": 0})
#         if existing:
#             result.append(existing)
#         else:
#             doc = {
#                 "id": str(uuid.uuid4()),
#                 "model_id": m["id"],
#                 "model_name": m["name"],
#                 "brand_id": m["brand_id"],
#                 "brand_name": brand_map.get(m["brand_id"], m["brand_id"]),
#                 "components": {c: 0 for c in DEFAULT_COMPONENTS},
#             }
#             await db.repair_costs.insert_one(doc)
#             doc.pop("_id", None)
#             result.append(doc)
#     return result


# @api_router.patch("/admin/repair-costs/{model_id}")
# async def admin_update_repair_cost(
#     model_id: str,
#     body: UpdateRepairCost,
#     current_user: dict = Depends(require_admin)
# ):
#     if body.cost < 0:
#         raise HTTPException(status_code=400, detail="Cost cannot be negative")
#     result = await db.repair_costs.update_one(
#         {"model_id": model_id},
#         {"$set": {f"components.{body.component}": body.cost, "updated_at": datetime.now(timezone.utc).isoformat()}}
#     )
#     if result.matched_count == 0:
#         raise HTTPException(status_code=404, detail="Model repair costs not found")
#     return {"success": True, "model_id": model_id, "component": body.component, "cost": body.cost}


# @api_router.post("/admin/repair-costs/{model_id}/components")
# async def admin_add_repair_component(
#     model_id: str,
#     body: AddRepairComponent,
#     current_user: dict = Depends(require_admin)
# ):
#     result = await db.repair_costs.update_one(
#         {"model_id": model_id},
#         {"$set": {f"components.{body.component}": body.cost, "updated_at": datetime.now(timezone.utc).isoformat()}}
#     )
#     if result.matched_count == 0:
#         raise HTTPException(status_code=404, detail="Model not found")
#     return {"success": True, "component": body.component, "cost": body.cost}


# @api_router.delete("/admin/repair-costs/{model_id}/components/{component}")
# async def admin_delete_repair_component(
#     model_id: str,
#     component: str,
#     current_user: dict = Depends(require_admin)
# ):
#     result = await db.repair_costs.update_one(
#         {"model_id": model_id},
#         {"$unset": {f"components.{component}": ""}}
#     )
#     if result.matched_count == 0:
#         raise HTTPException(status_code=404, detail="Model not found")
#     return {"success": True}

# # ============ APP SETUP ============

# app.include_router(api_router)

# app.add_middleware(
#     CORSMiddleware,
#     allow_credentials=True,
#     allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
# logger = logging.getLogger(__name__)


# @app.on_event("shutdown")
# async def shutdown_db_client():
#     client.close()


# @app.on_event("startup")
# async def seed_database():
#     admin_exists = await db.users.find_one({"role": "admin"})
#     if not admin_exists:
#         await db.users.insert_one({
#             "id": str(uuid.uuid4()),
#             "name": "Admin",
#             "email": "admin@phonexchange.com",
#             "phone": "0000000000",
#             "password": hash_password("admin123"),
#             "role": "admin",
#             "created_at": datetime.now(timezone.utc).isoformat(),
#         })
#         logger.info("Default admin created → email: admin@phonexchange.com  password: admin123")

#     if await db.brands.count_documents({}) > 0:
#         logger.info("Database already seeded")
#         return

#     logger.info("Seeding database...")

#     brands = [
#         {"id": "samsung", "name": "Samsung", "logo": "/brands/samsung.png"},
#         {"id": "xiaomi",  "name": "Xiaomi",  "logo": "/brands/xiaomi.png"},
#         {"id": "oneplus", "name": "OnePlus", "logo": "/brands/oneplus.png"},
#         {"id": "realme",  "name": "Realme",  "logo": "/brands/realme.png"},
#         {"id": "vivo",    "name": "Vivo",    "logo": "/brands/vivo.png"},
#         {"id": "oppo",    "name": "Oppo",    "logo": "/brands/oppo.png"},
#         {"id": "apple",   "name": "Apple",   "logo": "/brands/apple.png"},
#     ]
#     await db.brands.insert_many(brands)

#     models = [
#         {"id": "sam-s23",   "brand_id": "samsung", "name": "Galaxy S23",           "base_price": 45000, "image": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400"},
#         {"id": "sam-s22",   "brand_id": "samsung", "name": "Galaxy S22",           "base_price": 38000, "image": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400"},
#         {"id": "sam-a54",   "brand_id": "samsung", "name": "Galaxy A54",           "base_price": 28000, "image": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400"},
#         {"id": "xi-13pro",  "brand_id": "xiaomi",  "name": "13 Pro",               "base_price": 42000, "image": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400"},
#         {"id": "xi-12",     "brand_id": "xiaomi",  "name": "12",                   "base_price": 32000, "image": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400"},
#         {"id": "xi-note12", "brand_id": "xiaomi",  "name": "Redmi Note 12 Pro",    "base_price": 22000, "image": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400"},
#         {"id": "op-11",     "brand_id": "oneplus", "name": "11",                   "base_price": 48000, "image": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400"},
#         {"id": "op-nord3",  "brand_id": "oneplus", "name": "Nord 3",               "base_price": 28000, "image": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400"},
#         {"id": "real-11pro","brand_id": "realme",  "name": "11 Pro+",              "base_price": 30000, "image": "https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=400"},
#         {"id": "real-narzo","brand_id": "realme",  "name": "Narzo 60",             "base_price": 18000, "image": "https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=400"},
#     ]
#     await db.phone_models.insert_many(models)

#     questions = [
#         {"id": "q1",  "text": "Does the phone turn ON?",                "category": "Basic Functionality", "deduction_percentage": 0,  "is_blocking": True,  "yes_deducts": False},
#         {"id": "q2",  "text": "Does the phone charge properly?",        "category": "Basic Functionality", "deduction_percentage": 15, "is_blocking": False, "yes_deducts": False},
#         {"id": "q3",  "text": "Is the touchscreen fully responsive?",   "category": "Basic Functionality", "deduction_percentage": 12, "is_blocking": False, "yes_deducts": False},
#         {"id": "q4",  "text": "Are physical buttons working?",          "category": "Basic Functionality", "deduction_percentage": 5,  "is_blocking": False, "yes_deducts": False},
#         {"id": "q5",  "text": "Is fingerprint sensor working?",         "category": "Basic Functionality", "deduction_percentage": 3,  "is_blocking": False, "yes_deducts": False},
#         {"id": "q6",  "text": "Is face unlock working?",                "category": "Basic Functionality", "deduction_percentage": 2,  "is_blocking": False, "yes_deducts": False},
#         {"id": "q7",  "text": "Are speakers functioning correctly?",    "category": "Basic Functionality", "deduction_percentage": 4,  "is_blocking": False, "yes_deducts": False},
#         {"id": "q8",  "text": "Is microphone working?",                 "category": "Basic Functionality", "deduction_percentage": 8,  "is_blocking": False, "yes_deducts": False},
#         {"id": "q9",  "text": "Is vibration motor working?",            "category": "Basic Functionality", "deduction_percentage": 2,  "is_blocking": False, "yes_deducts": False},
#         {"id": "q10", "text": "Is WiFi working?",                       "category": "Basic Functionality", "deduction_percentage": 5,  "is_blocking": False, "yes_deducts": False},
#         {"id": "q11", "text": "Is Bluetooth working?",                  "category": "Basic Functionality", "deduction_percentage": 3,  "is_blocking": False, "yes_deducts": False},
#         {"id": "q12", "text": "Is mobile network detected?",            "category": "Basic Functionality", "deduction_percentage": 10, "is_blocking": False, "yes_deducts": False},
#         {"id": "q13", "text": "Is GPS working?",                        "category": "Basic Functionality", "deduction_percentage": 2,  "is_blocking": False, "yes_deducts": False},
#         {"id": "q14", "text": "Is the screen cracked or broken?",       "category": "Display",             "deduction_percentage": 20, "is_blocking": False, "yes_deducts": True},
#         {"id": "q15", "text": "Are there dead pixels or lines?",        "category": "Display",             "deduction_percentage": 15, "is_blocking": False, "yes_deducts": True},
#         {"id": "q16", "text": "Is there screen discoloration?",         "category": "Display",             "deduction_percentage": 10, "is_blocking": False, "yes_deducts": True},
#         {"id": "q17", "text": "Is there touch delay or ghost touch?",   "category": "Display",             "deduction_percentage": 12, "is_blocking": False, "yes_deducts": True},
#         {"id": "q18", "text": "Is brightness normal?",                  "category": "Display",             "deduction_percentage": 5,  "is_blocking": False, "yes_deducts": False},
#         {"id": "q19", "text": "Has display been replaced before?",      "category": "Display",             "deduction_percentage": 8,  "is_blocking": False, "yes_deducts": True},
#         {"id": "q20", "text": "Is battery backup normal?",              "category": "Battery",             "deduction_percentage": 15, "is_blocking": False, "yes_deducts": False},
#         {"id": "q21", "text": "Does phone heat abnormally?",            "category": "Battery",             "deduction_percentage": 10, "is_blocking": False, "yes_deducts": True},
#         {"id": "q22", "text": "Is battery swelling?",                   "category": "Battery",             "deduction_percentage": 25, "is_blocking": False, "yes_deducts": True},
#         {"id": "q23", "text": "Has battery been replaced before?",      "category": "Battery",             "deduction_percentage": 5,  "is_blocking": False, "yes_deducts": True},
#         {"id": "q24", "text": "Is fast charging working?",              "category": "Battery",             "deduction_percentage": 5,  "is_blocking": False, "yes_deducts": False},
#         {"id": "q25", "text": "Is rear camera working?",                "category": "Camera",              "deduction_percentage": 12, "is_blocking": False, "yes_deducts": False},
#         {"id": "q26", "text": "Is front camera working?",               "category": "Camera",              "deduction_percentage": 8,  "is_blocking": False, "yes_deducts": False},
#         {"id": "q27", "text": "Is there blurry or focus issue?",        "category": "Camera",              "deduction_percentage": 10, "is_blocking": False, "yes_deducts": True},
#         {"id": "q28", "text": "Is flash working?",                      "category": "Camera",              "deduction_percentage": 3,  "is_blocking": False, "yes_deducts": False},
#         {"id": "q29", "text": "Is camera glass cracked?",               "category": "Camera",              "deduction_percentage": 8,  "is_blocking": False, "yes_deducts": True},
#         {"id": "q30", "text": "Are there major dents or cracks?",       "category": "Body",                "deduction_percentage": 15, "is_blocking": False, "yes_deducts": True},
#         {"id": "q31", "text": "Is back panel damaged?",                 "category": "Body",                "deduction_percentage": 12, "is_blocking": False, "yes_deducts": True},
#         {"id": "q32", "text": "Is frame bent?",                         "category": "Body",                "deduction_percentage": 18, "is_blocking": False, "yes_deducts": True},
#         {"id": "q33", "text": "Are there water damage signs?",          "category": "Water Damage",        "deduction_percentage": 25, "is_blocking": False, "yes_deducts": True},
#         {"id": "q34", "text": "Is there rust near ports?",              "category": "Water Damage",        "deduction_percentage": 15, "is_blocking": False, "yes_deducts": True},
#         {"id": "q35", "text": "Has phone been exposed to water?",       "category": "Water Damage",        "deduction_percentage": 20, "is_blocking": False, "yes_deducts": True},
#         {"id": "q36", "text": "Are there moisture warnings?",           "category": "Water Damage",        "deduction_percentage": 10, "is_blocking": False, "yes_deducts": True},
#         {"id": "q37", "text": "Is Google account removed?",             "category": "Security",            "deduction_percentage": 0,  "is_blocking": True,  "yes_deducts": False},
#         {"id": "q38", "text": "Is screen lock removed?",                "category": "Security",            "deduction_percentage": 5,  "is_blocking": False, "yes_deducts": False},
#         {"id": "q39", "text": "Is IMEI valid?",                         "category": "Security",            "deduction_percentage": 0,  "is_blocking": True,  "yes_deducts": False},
#         {"id": "q40", "text": "Is device blacklisted?",                 "category": "Security",            "deduction_percentage": 0,  "is_blocking": True,  "yes_deducts": True},
#         {"id": "q41", "text": "Has any part been replaced?",            "category": "Repair History",      "deduction_percentage": 8,  "is_blocking": False, "yes_deducts": True},
#         {"id": "q42", "text": "Any third-party repairs done?",          "category": "Repair History",      "deduction_percentage": 10, "is_blocking": False, "yes_deducts": True},
#         {"id": "q43", "text": "Do you have charger?",                   "category": "Accessories",         "deduction_percentage": 2,  "is_blocking": False, "yes_deducts": False},
#         {"id": "q44", "text": "Do you have original box?",              "category": "Accessories",         "deduction_percentage": 3,  "is_blocking": False, "yes_deducts": False},
#         {"id": "q45", "text": "Do you have purchase bill?",             "category": "Accessories",         "deduction_percentage": 5,  "is_blocking": False, "yes_deducts": False},
#     ]
#     await db.questions.insert_many(questions)

#     phones_for_sale = [
#         {"id": "sale-1", "brand": "Samsung",  "model": "Galaxy S22 Ultra", "price": 42000, "condition": "Excellent", "image": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400", "description": "Like new condition, barely used for 6 months.", "specs": {"RAM": "12GB", "Storage": "256GB", "Battery": "95% Health", "Warranty": "3 Months"}, "in_stock": True},
#         {"id": "sale-2", "brand": "OnePlus",  "model": "10 Pro",           "price": 35000, "condition": "Good",      "image": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400", "description": "Well maintained, minor scratches on back.",   "specs": {"RAM": "8GB",  "Storage": "128GB", "Battery": "88% Health", "Warranty": "3 Months"}, "in_stock": True},
#         {"id": "sale-3", "brand": "Xiaomi",   "model": "13 Pro",           "price": 38000, "condition": "Excellent", "image": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400", "description": "Premium flagship in pristine condition.",      "specs": {"RAM": "12GB", "Storage": "256GB", "Battery": "92% Health", "Warranty": "6 Months"}, "in_stock": True},
#         {"id": "sale-4", "brand": "Samsung",  "model": "Galaxy A54",       "price": 24000, "condition": "Good",      "image": "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400", "description": "Mid-range champion, perfect for daily use.",   "specs": {"RAM": "8GB",  "Storage": "128GB", "Battery": "90% Health", "Warranty": "3 Months"}, "in_stock": True},
#         {"id": "sale-5", "brand": "Realme",   "model": "11 Pro+",          "price": 26000, "condition": "Excellent", "image": "https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=400", "description": "Fast charging beast with amazing display.",    "specs": {"RAM": "12GB", "Storage": "256GB", "Battery": "94% Health", "Warranty": "6 Months"}, "in_stock": True},
#         {"id": "sale-6", "brand": "OnePlus",  "model": "Nord 3",           "price": 24000, "condition": "Good",      "image": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400", "description": "Best value for money. Smooth performance.",    "specs": {"RAM": "8GB",  "Storage": "128GB", "Battery": "87% Health", "Warranty": "3 Months"}, "in_stock": True},
#     ]
#     await db.phones_for_sale.insert_many(phones_for_sale)

#     logger.info("Database seeding completed")



from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import OAuth2PasswordBearer
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from jose import JWTError, jwt
import bcrypt as _bcrypt
import os, logging, random, string, smtplib, uuid
import requests as http_requests
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from pathlib import Path
from pydantic import BaseModel, ConfigDict
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client    = AsyncIOMotorClient(mongo_url)
db        = client[os.environ['DB_NAME']]

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

app        = FastAPI()
api_router = APIRouter(prefix="/api")

# ── JWT ───────────────────────────────────────────────────────────────────────
oauth2_scheme   = OAuth2PasswordBearer(tokenUrl="/api/auth/login", auto_error=False)
JWT_SECRET      = os.environ.get("JWT_SECRET", "phonexchange_secret")
JWT_ALGORITHM   = "HS256"
JWT_EXPIRE_DAYS = 7

def hash_password(password: str) -> str:
    return _bcrypt.hashpw(password.encode("utf-8"), _bcrypt.gensalt()).decode("utf-8")

def verify_password(plain: str, hashed: str) -> bool:
    return _bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))

def create_token(data: dict) -> str:
    to_encode = data.copy()
    to_encode.update({"exp": datetime.now(timezone.utc) + timedelta(days=JWT_EXPIRE_DAYS)})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(token: str = Depends(oauth2_scheme)) -> Optional[dict]:
    if not token:
        return None
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            return None
        return await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
    except JWTError:
        return None

async def require_auth(current_user: Optional[dict] = Depends(get_current_user)):
    if not current_user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return current_user

async def require_admin(current_user: dict = Depends(require_auth)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# ── OTP helpers ───────────────────────────────────────────────────────────────
EMAIL_HOST     = os.environ.get("EMAIL_HOST", "smtp.gmail.com")
EMAIL_PORT     = int(os.environ.get("EMAIL_PORT", "587"))
EMAIL_USER_ENV = os.environ.get("EMAIL_USER", "")
EMAIL_PASS_ENV = os.environ.get("EMAIL_PASS", "")
EMAIL_FROM_ENV = os.environ.get("EMAIL_FROM", EMAIL_USER_ENV)
FAST2SMS_KEY   = os.environ.get("FAST2SMS_API_KEY", "")
OTP_EXPIRE_MIN = 10

def generate_otp() -> str:
    return "".join(random.choices(string.digits, k=6))

async def store_otp(identifier: str, otp: str, purpose: str):
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=OTP_EXPIRE_MIN)
    await db.otps.update_one(
        {"identifier": identifier, "purpose": purpose},
        {"$set": {"otp": otp, "expires_at": expires_at.isoformat(), "verified": False, "attempts": 0}},
        upsert=True,
    )

async def verify_otp_code(identifier: str, otp: str, purpose: str) -> bool:
    record = await db.otps.find_one({"identifier": identifier, "purpose": purpose})
    if not record:
        return False
    exp = datetime.fromisoformat(record["expires_at"])
    if exp.tzinfo is None:
        exp = exp.replace(tzinfo=timezone.utc)
    if datetime.now(timezone.utc) > exp:
        return False
    if record.get("attempts", 0) >= 5:
        return False
    if record["otp"] != otp:
        await db.otps.update_one({"identifier": identifier, "purpose": purpose}, {"$inc": {"attempts": 1}})
        return False
    await db.otps.update_one({"identifier": identifier, "purpose": purpose}, {"$set": {"verified": True}})
    return True

import asyncio
from concurrent.futures import ThreadPoolExecutor

_thread_pool = ThreadPoolExecutor(max_workers=4)

def _send_sms_blocking(phone: str, otp: str) -> bool:
    """Runs in a thread — safe to do blocking HTTP here."""
    if not FAST2SMS_KEY:
        return False
    try:
        message = f"Your PhoneXchange OTP is {otp}. Valid for 10 minutes. Do not share with anyone."
        resp = http_requests.post(
            "https://www.fast2sms.com/dev/bulkV2",
            headers={"authorization": FAST2SMS_KEY},
            json={
                "route": "q",
                "message": message,
                "language": "english",
                "flash": 0,
                "numbers": phone,
            },
            timeout=10,
        )
        data = resp.json()
        if data.get("return"):
            logger.info(f"SMS OTP sent to {phone}")
            return True
        logger.error(f"Fast2SMS error: {data}")
        return False
    except Exception as e:
        logger.error(f"SMS OTP failed: {e}")
        return False

def _send_email_blocking(to_email: str, otp: str, purpose: str) -> bool:
    """Runs in a thread — sends OTP email via SMTP."""
    if not EMAIL_USER_ENV or not EMAIL_PASS_ENV:
        return False
    try:
        subject_map = {
            "signup": "PhoneXchange — Your Signup OTP",
            "reset":  "PhoneXchange — Password Reset OTP",
            "login":  "PhoneXchange — Login OTP",
        }
        subject = subject_map.get(purpose, "PhoneXchange — Your OTP")
        body = (
            f"Your PhoneXchange OTP is: {otp}\n\n"
            f"This code expires in 10 minutes. Do not share it with anyone."
        )
        msg = MIMEMultipart()
        msg["From"]    = EMAIL_FROM_ENV
        msg["To"]      = to_email
        msg["Subject"] = subject
        msg.attach(MIMEText(body, "plain"))

        with smtplib.SMTP(EMAIL_HOST, EMAIL_PORT) as server:
            server.starttls()
            server.login(EMAIL_USER_ENV, EMAIL_PASS_ENV)
            server.sendmail(EMAIL_FROM_ENV, to_email, msg.as_string())

        logger.info(f"Email OTP sent to {to_email}")
        return True
    except Exception as e:
        logger.error(f"Email OTP failed: {e}")
        return False

async def send_sms_otp(phone: str, otp: str) -> bool:
    """Async wrapper — runs Fast2SMS call in thread pool."""
    loop = asyncio.get_running_loop()
    return await loop.run_in_executor(_thread_pool, _send_sms_blocking, phone, otp)

async def send_email_otp(to_email: str, otp: str, purpose: str) -> bool:
    """Async wrapper — runs SMTP in thread pool so event loop stays free."""
    loop = asyncio.get_running_loop()
    return await loop.run_in_executor(_thread_pool, _send_email_blocking, to_email, otp, purpose)


    # ── Models ────────────────────────────────────────────────────────────────────
class Brand(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str; name: str; logo: str

class PhoneModel(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str; brand_id: str; name: str; base_price: int; image: str

class Question(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str; text: str; category: str; deduction_percentage: float; is_blocking: bool; yes_deducts: bool

class PriceCalculationRequest(BaseModel):
    model_id: str; answers: Dict[str, bool]

class PriceCalculationResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    base_price: int; final_price: int; deductions: List[Dict[str, Any]]; is_blocked: bool; block_reason: Optional[str] = None

class PhoneForSale(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str; brand: str; model: str; price: int; condition: str
    image: str; description: str; specs: Dict[str, str]; in_stock: bool

class LeadSubmission(BaseModel):
    name: str; phone: str; area: str; preferred_time: str
    phone_model: Optional[str] = None; offered_price: Optional[int] = None
    remarks: Optional[str] = None; lead_type: str; address: Optional[str] = None

class LeadResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str; name: str; phone: str; area: str; lead_type: str; created_at: str

class UserCreate(BaseModel):
    name: str; email: str; phone: str; password: str

class UserLogin(BaseModel):
    email: str; password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str; name: str; email: str; phone: str; role: str

class Token(BaseModel):
    access_token: str; token_type: str; user: UserResponse

class UpdateLeadStatus(BaseModel):
    status: str

class UpdateDeliveryStatus(BaseModel):
    delivery_status: str

class UpdatePrice(BaseModel):
    base_price: int

class UpdateRepairCost(BaseModel):
    component: str; cost: int

class AddRepairComponent(BaseModel):
    component: str; cost: int

class SendOTPRequest(BaseModel):
    identifier: str; purpose: str

class VerifyOTPRequest(BaseModel):
    identifier: str; otp: str; purpose: str

class SignupWithOTP(BaseModel):
    name: str; email: str; phone: str; password: str; email_otp: str; phone_otp: str

class ForgotPasswordRequest(BaseModel):
    identifier: str

class ResetPasswordRequest(BaseModel):
    identifier: str; otp: str; new_password: str

# ── Public routes ─────────────────────────────────────────────────────────────
@api_router.get("/")
async def root():
    return {"message": "PhoneXchange Patna API"}

@api_router.get("/brands", response_model=List[Brand])
async def get_brands():
    return await db.brands.find({}, {"_id": 0}).to_list(100)

@api_router.get("/models/{brand_id}", response_model=List[PhoneModel])
async def get_models(brand_id: str):
    return await db.phone_models.find({"brand_id": brand_id}, {"_id": 0}).to_list(100)

@api_router.get("/questions", response_model=List[Question])
async def get_questions():
    return await db.questions.find({}, {"_id": 0}).to_list(100)

@api_router.post("/calculate-price", response_model=PriceCalculationResponse)
async def calculate_price(request: PriceCalculationRequest):
    phone_model = await db.phone_models.find_one({"id": request.model_id}, {"_id": 0})
    if not phone_model:
        raise HTTPException(status_code=404, detail="Phone model not found")
    base_price = phone_model["base_price"]
    questions  = await db.questions.find({}, {"_id": 0}).to_list(100)
    deductions = []; total_pct = 0; is_blocked = False; block_reason = None
    for q in questions:
        answer = request.answers.get(q["id"], False)
        if q["is_blocking"]:
            if (q["yes_deducts"] and answer) or (not q["yes_deducts"] and not answer):
                is_blocked = True; block_reason = q["text"]; break
        if q["yes_deducts"] and answer:
            deductions.append({"question": q["text"], "percentage": q["deduction_percentage"]}); total_pct += q["deduction_percentage"]
        elif not q["yes_deducts"] and not answer:
            deductions.append({"question": q["text"], "percentage": q["deduction_percentage"]}); total_pct += q["deduction_percentage"]
    final_price = 0 if is_blocked else int(base_price * (1 - total_pct / 100))
    return PriceCalculationResponse(base_price=base_price, final_price=final_price, deductions=deductions, is_blocked=is_blocked, block_reason=block_reason)

@api_router.get("/phones-for-sale", response_model=List[PhoneForSale])
async def get_phones_for_sale(brand: Optional[str] = None, min_price: Optional[int] = None, max_price: Optional[int] = None):
    query = {"in_stock": True}
    if brand: query["brand"] = brand
    if min_price is not None or max_price is not None:
        query["price"] = {}
        if min_price is not None: query["price"]["$gte"] = min_price
        if max_price is not None: query["price"]["$lte"] = max_price
    return await db.phones_for_sale.find(query, {"_id": 0}).to_list(100)

@api_router.get("/phones-for-sale/{phone_id}", response_model=PhoneForSale)
async def get_phone_detail(phone_id: str):
    phone = await db.phones_for_sale.find_one({"id": phone_id}, {"_id": 0})
    if not phone: raise HTTPException(status_code=404, detail="Phone not found")
    return phone

@api_router.post("/submit-lead", response_model=LeadResponse)
async def submit_lead(lead: LeadSubmission, current_user: Optional[dict] = Depends(get_current_user)):
    lead_id    = str(uuid.uuid4())
    created_at = datetime.now(timezone.utc).isoformat()
    await db.leads.insert_one({
        "id": lead_id, "name": lead.name, "phone": lead.phone, "area": lead.area,
        "preferred_time": lead.preferred_time, "phone_model": lead.phone_model,
        "offered_price": lead.offered_price, "remarks": lead.remarks,
        "lead_type": lead.lead_type, "address": lead.address,
        "status": "pending", "delivery_status": None, "created_at": created_at,
        "user_id": current_user["id"] if current_user else None,
    })
    return LeadResponse(id=lead_id, name=lead.name, phone=lead.phone, area=lead.area, lead_type=lead.lead_type, created_at=created_at)

# ── Auth routes ───────────────────────────────────────────────────────────────
@api_router.post("/auth/send-otp")
async def send_otp(req: SendOTPRequest):
    identifier = req.identifier.strip()
    purpose    = req.purpose
    if purpose not in ("signup", "reset", "login"):
        raise HTTPException(status_code=400, detail="Invalid purpose")
    is_email = "@" in identifier
    key = identifier.lower() if is_email else identifier
    if purpose == "signup":
        if is_email:
            if await db.users.find_one({"email": key}):
                raise HTTPException(status_code=400, detail="Email already registered. Please login.")
        else:
            if await db.users.find_one({"phone": identifier}):
                raise HTTPException(status_code=400, detail="Mobile number already registered. Please login.")
    if purpose == "reset":
        user = await db.users.find_one({"email": key} if is_email else {"phone": identifier})
        if not user:
            raise HTTPException(status_code=404, detail="No account found with this email or mobile number.")
    otp = generate_otp()
    await store_otp(key, otp, purpose)
    sent_email = await send_email_otp(key, otp, purpose) if is_email else False
    sent_sms = await send_sms_otp(identifier, otp) if not is_email else False
    dev_otp    = otp if (not sent_email and not sent_sms) else None
    if dev_otp:
        logger.warning(f"DEV MODE — OTP for {identifier}: {otp}")
    return {"success": True, "sent_email": sent_email, "sent_sms": sent_sms, "dev_otp": dev_otp, "message": "OTP sent"}

@api_router.post("/auth/verify-otp")
async def verify_otp_endpoint(req: VerifyOTPRequest):
    key = req.identifier.strip().lower() if "@" in req.identifier else req.identifier.strip()
    if not await verify_otp_code(key, req.otp.strip(), req.purpose):
        raise HTTPException(status_code=400, detail="Invalid or expired OTP.")
    return {"success": True, "message": "OTP verified"}

@api_router.post("/auth/signup", response_model=Token)
async def signup(user_data: UserCreate):
    email = user_data.email.lower().strip()
    phone = user_data.phone.strip()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered. Please login instead.")
    if await db.users.find_one({"phone": phone}):
        raise HTTPException(status_code=400, detail="Mobile number already registered. Please login instead.")
    user_id  = str(uuid.uuid4())
    user_doc = {"id": user_id, "name": user_data.name.strip(), "email": email, "phone": phone,
                "password": hash_password(user_data.password), "role": "customer",
                "created_at": datetime.now(timezone.utc).isoformat()}
    await db.users.insert_one(user_doc)
    token = create_token({"sub": user_id, "role": "customer"})
    return Token(access_token=token, token_type="bearer",
                 user=UserResponse(id=user_id, name=user_doc["name"], email=email, phone=phone, role="customer"))

@api_router.post("/auth/signup-verified", response_model=Token)
async def signup_verified(user_data: SignupWithOTP):
    email = user_data.email.lower().strip()
    phone = user_data.phone.strip()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered. Please login instead.")
    if await db.users.find_one({"phone": phone}):
        raise HTTPException(status_code=400, detail="Mobile number already registered. Please login instead.")
    if not await verify_otp_code(email, user_data.email_otp.strip(), "signup"):
        raise HTTPException(status_code=400, detail="Invalid or expired email OTP.")
    if not await verify_otp_code(phone, user_data.phone_otp.strip(), "signup"):
        raise HTTPException(status_code=400, detail="Invalid or expired mobile OTP.")
    user_id  = str(uuid.uuid4())
    user_doc = {"id": user_id, "name": user_data.name.strip(), "email": email, "phone": phone,
                "password": hash_password(user_data.password), "role": "customer",
                "email_verified": True, "phone_verified": True,
                "created_at": datetime.now(timezone.utc).isoformat()}
    await db.users.insert_one(user_doc)
    await db.otps.delete_many({"identifier": {"$in": [email, phone]}, "purpose": "signup"})
    token = create_token({"sub": user_id, "role": "customer"})
    return Token(access_token=token, token_type="bearer",
                 user=UserResponse(id=user_id, name=user_doc["name"], email=email, phone=phone, role="customer"))

@api_router.post("/auth/login", response_model=Token)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email.lower().strip()})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_token({"sub": user["id"], "role": user["role"]})
    return Token(access_token=token, token_type="bearer",
                 user=UserResponse(id=user["id"], name=user["name"], email=user["email"], phone=user["phone"], role=user["role"]))

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(require_auth)):
    return UserResponse(**current_user)

@api_router.post("/auth/forgot-password")
async def forgot_password(req: ForgotPasswordRequest):
    identifier = req.identifier.strip()
    is_email   = "@" in identifier
    key        = identifier.lower() if is_email else identifier
    user       = await db.users.find_one({"email": key} if is_email else {"phone": identifier})
    if not user:
        return {"success": True, "message": "If an account exists, an OTP has been sent.", "dev_otp": None}
    otp = generate_otp()
    await store_otp(key, otp, "reset")
    sent = await send_email_otp(key, otp, "reset") if is_email else await send_sms_otp(identifier, otp)
    dev_otp = otp if not sent else None
    if dev_otp:
        logger.warning(f"DEV MODE — Reset OTP for {identifier}: {otp}")
    return {"success": True, "message": "OTP sent.", "dev_otp": dev_otp}

@api_router.post("/auth/reset-password")
async def reset_password(req: ResetPasswordRequest):
    identifier = req.identifier.strip()
    is_email   = "@" in identifier
    key        = identifier.lower() if is_email else identifier
    if not await verify_otp_code(key, req.otp.strip(), "reset"):
        raise HTTPException(status_code=400, detail="Invalid or expired OTP.")
    if len(req.new_password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")
    query  = {"email": key} if is_email else {"phone": identifier}
    result = await db.users.update_one(query, {"$set": {"password": hash_password(req.new_password)}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Account not found.")
    await db.otps.delete_one({"identifier": key, "purpose": "reset"})
    return {"success": True, "message": "Password updated successfully."}

# ── Customer routes ───────────────────────────────────────────────────────────
@api_router.get("/my/bookings")
async def get_my_bookings(current_user: dict = Depends(require_auth)):
    return await db.leads.find(
        {"$or": [{"user_id": current_user["id"]}, {"phone": current_user["phone"]}]},
        {"_id": 0}
    ).sort("created_at", -1).to_list(200)

@api_router.patch("/my/bookings/{lead_id}/delivery")
async def customer_update_delivery(lead_id: str, body: UpdateDeliveryStatus, current_user: dict = Depends(require_auth)):
    if body.delivery_status not in ("delivered", "received_in_store"):
        raise HTTPException(status_code=400, detail="Invalid delivery_status")
    lead = await db.leads.find_one({"id": lead_id})
    if not lead: raise HTTPException(status_code=404, detail="Booking not found")
    if lead.get("user_id") != current_user["id"] and lead.get("phone") != current_user["phone"]:
        raise HTTPException(status_code=403, detail="Not your booking")
    if lead.get("status") not in ("completed", "ready"):
        raise HTTPException(status_code=400, detail="Can only confirm after repair is completed")
    await db.leads.update_one({"id": lead_id}, {"$set": {"delivery_status": body.delivery_status, "delivery_confirmed_at": datetime.now(timezone.utc).isoformat()}})
    return {"success": True, "delivery_status": body.delivery_status}

# ── Admin routes ──────────────────────────────────────────────────────────────
@api_router.get("/admin/stats")
async def admin_stats(current_user: dict = Depends(require_admin)):
    return {
        "total_leads":     await db.leads.count_documents({}),
        "repair_leads":    await db.leads.count_documents({"lead_type": "repair"}),
        "sell_leads":      await db.leads.count_documents({"lead_type": "sell"}),
        "buy_leads":       await db.leads.count_documents({"lead_type": "buy"}),
        "pending":         await db.leads.count_documents({"status": "pending"}),
        "completed":       await db.leads.count_documents({"status": "completed"}),
        "delivered":       await db.leads.count_documents({"delivery_status": {"$in": ["delivered", "received_in_store"]}}),
        "total_customers": await db.users.count_documents({"role": "customer"}),
    }

@api_router.get("/admin/leads")
async def admin_get_leads(lead_type: Optional[str] = None, status: Optional[str] = None, current_user: dict = Depends(require_admin)):
    query = {}
    if lead_type: query["lead_type"] = lead_type
    if status:    query["status"]    = status
    return await db.leads.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)

@api_router.patch("/admin/leads/{lead_id}/status")
async def admin_update_lead_status(lead_id: str, body: UpdateLeadStatus, current_user: dict = Depends(require_admin)):
    valid = ["pending","order_received","picked_up","under_repair","ready","completed","cancelled"]
    if body.status not in valid:
        raise HTTPException(status_code=400, detail=f"Status must be one of {valid}")
    result = await db.leads.update_one({"id": lead_id}, {"$set": {"status": body.status, "updated_at": datetime.now(timezone.utc).isoformat()}})
    if result.matched_count == 0: raise HTTPException(status_code=404, detail="Lead not found")
    return {"success": True, "status": body.status}

@api_router.get("/admin/customers")
async def admin_get_customers(current_user: dict = Depends(require_admin)):
    return await db.users.find({"role": "customer"}, {"_id": 0, "password": 0}).sort("created_at", -1).to_list(500)

@api_router.get("/admin/prices")
async def admin_get_prices(current_user: dict = Depends(require_admin)):
    models    = await db.phone_models.find({}, {"_id": 0}).to_list(500)
    brands    = await db.brands.find({}, {"_id": 0}).to_list(100)
    brand_map = {b["id"]: b["name"] for b in brands}
    for m in models: m["brand_name"] = brand_map.get(m["brand_id"], m["brand_id"])
    return models

@api_router.patch("/admin/prices/{model_id}")
async def admin_update_price(model_id: str, body: UpdatePrice, current_user: dict = Depends(require_admin)):
    if body.base_price <= 0: raise HTTPException(status_code=400, detail="Price must be > 0")
    result = await db.phone_models.update_one({"id": model_id}, {"$set": {"base_price": body.base_price}})
    if result.matched_count == 0: raise HTTPException(status_code=404, detail="Model not found")
    return {"success": True, "base_price": body.base_price}

@api_router.post("/admin/prices")
async def admin_add_model(model: dict, current_user: dict = Depends(require_admin)):
    model["id"] = str(uuid.uuid4())
    model["created_at"] = datetime.now(timezone.utc).isoformat()
    await db.phone_models.insert_one(model)
    model.pop("_id", None)
    return model

DEFAULT_COMPONENTS = ["Screen Replacement","Battery Replacement","Charging Port","Back Panel","Camera Glass","Front Camera","Rear Camera","Speaker","Microphone","Motherboard","SIM Tray","Volume Buttons","Power Button","Fingerprint Sensor","Water Damage Treatment"]

@api_router.get("/admin/repair-costs")
async def admin_get_repair_costs(current_user: dict = Depends(require_admin)):
    models    = await db.phone_models.find({}, {"_id": 0}).to_list(500)
    brands    = await db.brands.find({}, {"_id": 0}).to_list(100)
    brand_map = {b["id"]: b["name"] for b in brands}
    result    = []
    for m in models:
        existing = await db.repair_costs.find_one({"model_id": m["id"]}, {"_id": 0})
        if existing:
            result.append(existing)
        else:
            doc = {"id": str(uuid.uuid4()), "model_id": m["id"], "model_name": m["name"],
                   "brand_id": m["brand_id"], "brand_name": brand_map.get(m["brand_id"], m["brand_id"]),
                   "components": {c: 0 for c in DEFAULT_COMPONENTS}}
            await db.repair_costs.insert_one(doc)
            doc.pop("_id", None)
            result.append(doc)
    return result

@api_router.patch("/admin/repair-costs/{model_id}")
async def admin_update_repair_cost(model_id: str, body: UpdateRepairCost, current_user: dict = Depends(require_admin)):
    if body.cost < 0: raise HTTPException(status_code=400, detail="Cost cannot be negative")
    result = await db.repair_costs.update_one({"model_id": model_id}, {"$set": {f"components.{body.component}": body.cost}})
    if result.matched_count == 0: raise HTTPException(status_code=404, detail="Not found")
    return {"success": True, "component": body.component, "cost": body.cost}

@api_router.post("/admin/repair-costs/{model_id}/components")
async def admin_add_repair_component(model_id: str, body: AddRepairComponent, current_user: dict = Depends(require_admin)):
    await db.repair_costs.update_one({"model_id": model_id}, {"$set": {f"components.{body.component}": body.cost}})
    return {"success": True}

@api_router.delete("/admin/repair-costs/{model_id}/components/{component}")
async def admin_delete_repair_component(model_id: str, component: str, current_user: dict = Depends(require_admin)):
    await db.repair_costs.update_one({"model_id": model_id}, {"$unset": {f"components.{component}": ""}})
    return {"success": True}

# ── App setup ─────────────────────────────────────────────────────────────────
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

@app.on_event("startup")
async def seed_database():
    admin_exists = await db.users.find_one({"role": "admin"})
    if not admin_exists:
        await db.users.insert_one({
            "id": str(uuid.uuid4()), "name": "Admin",
            "email": "admin@phonexchange.com", "phone": "0000000000",
            "password": hash_password("admin123"), "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info("Default admin created → admin@phonexchange.com / admin123")

    if await db.brands.count_documents({}) > 0:
        logger.info("Database already seeded"); return

    logger.info("Seeding database...")
    await db.brands.insert_many([
        {"id":"samsung","name":"Samsung","logo":"/brands/samsung.png"},
        {"id":"xiaomi","name":"Xiaomi","logo":"/brands/xiaomi.png"},
        {"id":"oneplus","name":"OnePlus","logo":"/brands/oneplus.png"},
        {"id":"realme","name":"Realme","logo":"/brands/realme.png"},
        {"id":"vivo","name":"Vivo","logo":"/brands/vivo.png"},
        {"id":"oppo","name":"Oppo","logo":"/brands/oppo.png"},
        {"id":"apple","name":"Apple","logo":"/brands/apple.png"},
    ])
    await db.phone_models.insert_many([
        {"id":"sam-s23","brand_id":"samsung","name":"Galaxy S23","base_price":45000,"image":"https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400"},
        {"id":"sam-s22","brand_id":"samsung","name":"Galaxy S22","base_price":38000,"image":"https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400"},
        {"id":"sam-a54","brand_id":"samsung","name":"Galaxy A54","base_price":28000,"image":"https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400"},
        {"id":"xi-13pro","brand_id":"xiaomi","name":"13 Pro","base_price":42000,"image":"https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400"},
        {"id":"xi-12","brand_id":"xiaomi","name":"12","base_price":32000,"image":"https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400"},
        {"id":"xi-note12","brand_id":"xiaomi","name":"Redmi Note 12 Pro","base_price":22000,"image":"https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400"},
        {"id":"op-11","brand_id":"oneplus","name":"11","base_price":48000,"image":"https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400"},
        {"id":"op-nord3","brand_id":"oneplus","name":"Nord 3","base_price":28000,"image":"https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400"},
        {"id":"real-11pro","brand_id":"realme","name":"11 Pro+","base_price":30000,"image":"https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=400"},
        {"id":"real-narzo","brand_id":"realme","name":"Narzo 60","base_price":18000,"image":"https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=400"},
    ])
    await db.questions.insert_many([
        {"id":"q1","text":"Does the phone turn ON?","category":"Basic Functionality","deduction_percentage":0,"is_blocking":True,"yes_deducts":False},
        {"id":"q2","text":"Does the phone charge properly?","category":"Basic Functionality","deduction_percentage":15,"is_blocking":False,"yes_deducts":False},
        {"id":"q3","text":"Is the touchscreen fully responsive?","category":"Basic Functionality","deduction_percentage":12,"is_blocking":False,"yes_deducts":False},
        {"id":"q4","text":"Are physical buttons working?","category":"Basic Functionality","deduction_percentage":5,"is_blocking":False,"yes_deducts":False},
        {"id":"q14","text":"Is the screen cracked or broken?","category":"Display","deduction_percentage":20,"is_blocking":False,"yes_deducts":True},
        {"id":"q20","text":"Is battery backup normal?","category":"Battery","deduction_percentage":15,"is_blocking":False,"yes_deducts":False},
        {"id":"q22","text":"Is battery swelling?","category":"Battery","deduction_percentage":25,"is_blocking":False,"yes_deducts":True},
        {"id":"q25","text":"Is rear camera working?","category":"Camera","deduction_percentage":12,"is_blocking":False,"yes_deducts":False},
        {"id":"q33","text":"Are there water damage signs?","category":"Water Damage","deduction_percentage":25,"is_blocking":False,"yes_deducts":True},
        {"id":"q37","text":"Is Google account removed?","category":"Security","deduction_percentage":0,"is_blocking":True,"yes_deducts":False},
        {"id":"q39","text":"Is IMEI valid?","category":"Security","deduction_percentage":0,"is_blocking":True,"yes_deducts":False},
    ])
    await db.phones_for_sale.insert_many([
        {"id":"sale-1","brand":"Samsung","model":"Galaxy S22 Ultra","price":42000,"condition":"Excellent","image":"https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400","description":"Like new, barely used.","specs":{"RAM":"12GB","Storage":"256GB","Battery":"95% Health","Warranty":"3 Months"},"in_stock":True},
        {"id":"sale-2","brand":"OnePlus","model":"10 Pro","price":35000,"condition":"Good","image":"https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400","description":"Well maintained, works perfectly.","specs":{"RAM":"8GB","Storage":"128GB","Battery":"88% Health","Warranty":"3 Months"},"in_stock":True},
        {"id":"sale-3","brand":"Xiaomi","model":"13 Pro","price":38000,"condition":"Excellent","image":"https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400","description":"Pristine condition, all accessories included.","specs":{"RAM":"12GB","Storage":"256GB","Battery":"92% Health","Warranty":"6 Months"},"in_stock":True},
    ])
    logger.info("Database seeding completed")