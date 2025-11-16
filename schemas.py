from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class ContactBase(BaseModel):
    FirstName: Optional[str] = None
    LastName: Optional[str] = None
    EmailAddress: EmailStr
    LinkedInURL: Optional[str] = None
    PhoneNumber: Optional[str] = None
    Country: Optional[str] = None
    Location: Optional[str] = None
    Industry: Optional[str] = None
    CompanyName: Optional[str] = None
    JobTitle: Optional[str] = None
    WebsiteURL: Optional[str] = None
    ProductID: Optional[int] = None
    CampaignID: Optional[int] = None
    Status: Optional[str] = "Active"
    CompanyDescription: Optional[str] = None
    AboutContact: Optional[str] = None
    Headline: Optional[str] = None

class ContactCreate(ContactBase):
    pass

class ContactUpdate(ContactBase):
    EmailAddress: Optional[EmailStr] = None

class Contact(ContactBase):
    ContactID: int
    CreatedDate: Optional[datetime] = None
    LastUpdated: Optional[datetime] = None

    class Config:
        from_attributes = True

class ProductBase(BaseModel):
    ProductName: str
    ProductDescription: Optional[str] = None

class ProductCreate(ProductBase):
    pass

class Product(ProductBase):
    ProductID: int
    CreatedAt: Optional[datetime] = None

    class Config:
        from_attributes = True

class CampaignBase(BaseModel):
    CampaignName: str
    CampaignDescription: Optional[str] = None

class CampaignCreate(CampaignBase):
    pass

class Campaign(CampaignBase):
    CampaignID: int
    CreatedAt: Optional[datetime] = None

    class Config:
        from_attributes = True

class SequenceDetail(BaseModel):
    SequenceID: int
    ContactID: int
    ContactName: Optional[str] = None
    EmailAddress: Optional[str] = None
    CampaignName: Optional[str] = None
    ThreadID: Optional[str] = None
    Replied: Optional[bool] = False
    OptedOut: Optional[bool] = False
    RepliedDate: Optional[datetime] = None
    CreatedDate: Optional[datetime] = None
