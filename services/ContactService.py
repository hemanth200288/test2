from queries import ContactQueries

class ContactService:
    
    @staticmethod
    def get_contacts_count(search_term=None, campaign_id=None, product_id=None, status=None):
        """Get total count of contacts"""
        return ContactQueries.get_contacts_count(
        search_term=search_term,
        campaign_id=campaign_id,
        product_id=product_id,
        status=status
    )

    @staticmethod
    def get_contacts(campaign_id=None, product_id=None, status=None):
        """Get all contacts with optional filtering"""
        return ContactQueries.get_all_contacts(campaign_id, product_id, status)
    
    @staticmethod
    def get_contacts_paginated(page=1, page_size=20, search_term=None, campaign_id=None, product_id=None, status=None):
        """Get contacts with page-based pagination"""
        return ContactQueries.get_contacts_paginated(
        page=page,
        page_size=page_size,
        search_term=search_term,
        campaign_id=campaign_id,
        product_id=product_id,
        status=status
    )

    @staticmethod
    def get_contact(contact_id):
        """Get a specific contact by ID"""
        return ContactQueries.get_contact_by_id(contact_id)
    
    @staticmethod
    def search_contacts(search_term):
        """Search contacts by email, first name, or last name"""
        return ContactQueries.search_contacts(search_term)
    
    @staticmethod
    def update_contact_status(contact_id, status):
        """Update contact status"""
        return ContactQueries.update_contact_status(contact_id, status)
    
    @staticmethod
    def get_contact_sequences(contact_id):
        """Get sequences for a specific contact"""
        return ContactQueries.get_contact_sequences(contact_id)
    
    @staticmethod
    def create_contact(contact_data):
        """Create a new contact"""
        from queries import ContactQueries
        return ContactQueries.create_contact(contact_data)
    
    @staticmethod
    def update_contact(contact_id, contact_data):
        """Update an existing contact"""
        from queries import ContactQueries
        return ContactQueries.update_contact(contact_id, contact_data)
    
    @staticmethod
    def search(search_term):
        """Search contacts"""
        return ContactQueries.search_contacts(search_term)
    
    @staticmethod
    async def bulk_upload_csv(content, campaign_id=None, product_id=None):
        """Bulk upload contacts from CSV with optional campaign and product assignment"""
        import csv
        import io
        
        try:
            # Decode content
            csv_content = content.decode('utf-8')
            csv_reader = csv.DictReader(io.StringIO(csv_content))
            
            created_count = 0
            errors = []
            skipped_count = 0
            
            for row_num, row in enumerate(csv_reader, start=2):
                try:
                    # Map CSV columns to contact data
                    contact_data = {
                        'EmailAddress': row.get('email', row.get('EmailAddress', row.get('Email', ''))).strip(),
                        'FirstName': row.get('first_name', row.get('FirstName', row.get('First Name', ''))).strip() or None,
                        'LastName': row.get('last_name', row.get('LastName', row.get('Last Name', ''))).strip() or None,
                        'CompanyName': row.get('company', row.get('CompanyName', row.get('Company', ''))).strip() or None,
                        'JobTitle': row.get('job_title', row.get('JobTitle', row.get('Job Title', ''))).strip() or None,
                        'LinkedInURL': row.get('linkedin', row.get('LinkedInURL', row.get('LinkedIn', ''))).strip() or None,
                        'Country': row.get('country', row.get('Country', '')).strip() or None,
                        'Location': row.get('location', row.get('Location', '')).strip() or None,
                        'Industry': row.get('industry', row.get('Industry', '')).strip() or None,
                    }
                    
                    # Assign bulk campaign and product IDs if provided
                    if campaign_id:
                        contact_data['CampaignID'] = campaign_id
                    if product_id:
                        contact_data['ProductID'] = product_id
                    
                    # Validate email address is present
                    if not contact_data['EmailAddress']:
                        errors.append(f"Row {row_num}: Missing email address")
                        skipped_count += 1
                        continue
                    
                    # Create contact using stored procedure
                    result = ContactQueries.create_contact(contact_data)
                    
                    # Check if contact was created or blocked
                    if result and result.get('Status'):
                        status = result.get('Status')
                        if status == 'BLOCKED':
                            skipped_count += 1
                            errors.append(f"Row {row_num}: Contact blocked - {result.get('Reason', 'Duplicate')}")
                        elif status in ['New', 'Duplicate']:
                            created_count += 1
                        else:
                            skipped_count += 1
                    else:
                        created_count += 1
                        
                except Exception as e:
                    errors.append(f"Row {row_num}: {str(e)}")
                    skipped_count += 1
            
            return {
                "success": True,
                "created_count": created_count,
                "skipped_count": skipped_count,
                "errors": errors[:50]  # Limit errors to first 50 to avoid huge responses
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": f"Failed to process CSV: {str(e)}"
            }