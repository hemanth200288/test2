from database import execute_query, execute_stored_procedure
from datetime import datetime, timedelta

class ContactQueries:
    
    @staticmethod
    def get_contacts_count(search_term=None, campaign_id=None, product_id=None, status=None):
        """Get total count for pagination"""
        params = [search_term, campaign_id, product_id, status]
        result = execute_stored_procedure('sp_GetContactsCount', params)
        return result[0]['TotalCount'] if result else 0
    
    @staticmethod
    def get_all_contacts(campaign_id=None, product_id=None, status=None):
        """Get contacts using optimized stored procedure with indexing"""
        return execute_stored_procedure('sp_GetContactsSimple')
    
    @staticmethod
    def get_contacts_paginated(page=1, page_size=20, search_term=None, campaign_id=None, product_id=None, status=None):
        """Get paginated contacts with page numbers"""
        params = [page_size, page, search_term, campaign_id, product_id, status]
        return execute_stored_procedure('sp_GetContactsPageBased', params)
    
    @staticmethod
    def get_contact_by_id(contact_id):
        query = """
            SELECT c.*, p.ProductName, cmp.CampaignName
            FROM Contacts c
            LEFT JOIN Products p ON c.ProductID = p.ProductID
            LEFT JOIN Campaigns cmp ON c.CampaignID = cmp.CampaignID
            WHERE c.ContactID = ?
        """
        result = execute_query(query, [contact_id], fetch_all=True)
        return result[0] if result else None
    
    @staticmethod
    def search_contacts(search_term):
        query = """
            SELECT c.*, p.ProductName, cmp.CampaignName
            FROM Contacts c
            LEFT JOIN Products p ON c.ProductID = p.ProductID
            LEFT JOIN Campaigns cmp ON c.CampaignID = cmp.CampaignID
            WHERE c.EmailAddress LIKE ? 
               OR c.FirstName LIKE ? 
               OR c.LastName LIKE ?
               OR c.CompanyName LIKE ?
            ORDER BY c.CreatedDate DESC
        """
        search_pattern = f"%{search_term}%"
        return execute_query(query, [search_pattern] * 4)
    
    @staticmethod
    def create_contact(contact_data):
        """Create contact using optimized stored procedure"""
        params = [
            contact_data.get('FirstName'),
            contact_data.get('LastName'),
            contact_data.get('EmailAddress'),
            contact_data.get('LinkedInURL'),
            contact_data.get('ProductID'),
            contact_data.get('CampaignID')
        ]
        result = execute_stored_procedure('usp_InsertContact', params)
        return result[0] if result else {'ContactID': 0, 'Status': 'ERROR', 'Reason': 'Unknown error'}
    
    @staticmethod
    def update_contact(contact_id, contact_data):
        fields = []
        params = []
        
        for key, value in contact_data.items():
            if value is not None:
                fields.append(f"{key} = ?")
                params.append(value)
        
        if not fields:
            return False
        
        fields.append("LastUpdated = GETDATE()")
        params.append(contact_id)
        
        query = f"UPDATE Contacts SET {', '.join(fields)} WHERE ContactID = ?"
        execute_query(query, params, fetch_all=False)
        return True
    
    @staticmethod
    def update_contact_status(contact_id, status):
        """Update contact status specifically"""
        query = "UPDATE Contacts SET Status = ?, LastUpdated = GETDATE() WHERE ContactID = ?"
        execute_query(query, [status, contact_id], fetch_all=False)
        return True
    
    @staticmethod
    def get_contact_sequences(contact_id):
        """Get sequences for a specific contact"""
        query = """
            SELECT s.*, el.EmailStatus, el.Subject, el.SentDate
            FROM Sequences s
            LEFT JOIN EmailLogs el ON s.SequenceID = el.SequenceID
            WHERE s.ContactID = ?
            ORDER BY s.CreatedDate DESC
        """
        return execute_query(query, [contact_id])
    
    @staticmethod
    def delete_contact(contact_id):
        """Delete a contact and all related sequences/email logs"""
        try:
            # First delete related email logs
            delete_emails_query = """
                DELETE el FROM EmailLogs el
                INNER JOIN Sequences s ON el.SequenceID = s.SequenceID
                WHERE s.ContactID = ?
            """
            execute_query(delete_emails_query, [contact_id], fetch_all=False)
            
            # Then delete sequences
            delete_sequences_query = "DELETE FROM Sequences WHERE ContactID = ?"
            execute_query(delete_sequences_query, [contact_id], fetch_all=False)
            
            # Finally delete the contact
            delete_contact_query = "DELETE FROM Contacts WHERE ContactID = ?"
            execute_query(delete_contact_query, [contact_id], fetch_all=False)
            
            return True
        except Exception as e:
            raise Exception(f"Failed to delete contact: {str(e)}")


from database import execute_query

class ProductQueries:
    
    @staticmethod
    def get_all_products():
        """Get all products"""
        try:
            query = "SELECT ProductID, ProductName, ProductDescription, CreatedAt FROM Products ORDER BY ProductID DESC"
            return execute_query(query)
        except Exception as e:
            print(f"Error getting all products: {str(e)}")
            return []
    
    @staticmethod
    def get_products_count():
        """Get total number of products"""
        try:
            query = "SELECT COUNT(*) as total FROM Products"
            result = execute_query(query)
            return result[0]['total'] if result else 0
        except Exception as e:
            print(f"Error getting products count: {str(e)}")
            return 0

    @staticmethod
    def get_products_paginated(offset: int, limit: int):
        """Get paginated products for SQL Server"""
        try:
            query = """
                SELECT ProductID, ProductName, ProductDescription, CreatedAt
                FROM Products 
                ORDER BY ProductID DESC
                OFFSET ? ROWS FETCH NEXT ? ROWS ONLY
            """
            return execute_query(query, (offset, limit))
        except Exception as e:
            print(f"Error getting paginated products: {str(e)}")
            return []

    @staticmethod
    def get_product_by_id(product_id):
        """Get product by ID"""
        try:
            query = "SELECT ProductID, ProductName, ProductDescription, CreatedAt FROM Products WHERE ProductID = ?"
            result = execute_query(query, (product_id,))
            return result[0] if result else None
        except Exception as e:
            print(f"Error getting product by ID: {str(e)}")
            return None

    @staticmethod
    def create_product(product_data):
        """Create new product"""
        try:
            query = "INSERT INTO Products (ProductName, ProductDescription) VALUES (?, ?)"
            params = (product_data["ProductName"], product_data.get("ProductDescription"))
            execute_query(query, params, fetch_all=False)
            return {"success": True, "message": "Product created successfully"}
        except Exception as e:
            print(f"Error creating product: {str(e)}")
            return {"success": False, "message": str(e)}

    @staticmethod
    def update_product(product_id, product_data):
        """Update existing product"""
        try:
            query = "UPDATE Products SET ProductName = ?, ProductDescription = ? WHERE ProductID = ?"
            params = (product_data["ProductName"], product_data.get("ProductDescription"), product_id)
            execute_query(query, params, fetch_all=False)
            return {"success": True, "message": "Product updated successfully"}
        except Exception as e:
            print(f"Error updating product: {str(e)}")
            return {"success": False, "message": str(e)}

    @staticmethod
    def delete_product(product_id):
        """Delete product"""
        try:
            # Check if product is used in any contacts
            check_query = "SELECT COUNT(*) as count FROM Contacts WHERE ProductID = ?"
            check_result = execute_query(check_query, (product_id,))
            
            if check_result and check_result[0]['count'] > 0:
                return {
                    "success": False, 
                    "message": "Cannot delete product. It is being used by one or more contacts."
                }
            
            # Delete the product
            query = "DELETE FROM Products WHERE ProductID = ?"
            execute_query(query, (product_id,), fetch_all=False)
            return {"success": True, "message": "Product deleted successfully"}
        except Exception as e:
            print(f"Error deleting product: {str(e)}")
            return {"success": False, "message": str(e)}
class CampaignQueries:
    @staticmethod
    def get_all_campaigns():
        query = """
            SELECT c.*, COUNT(DISTINCT s.SequenceID) as SequenceCount,
                   COUNT(DISTINCT ct.ContactID) as ContactCount,
                   c.CreatedAt as CreatedDate
            FROM Campaigns c
            LEFT JOIN Sequences s ON c.CampaignID = s.CampaignID
            LEFT JOIN Contacts ct ON c.CampaignID = ct.CampaignID
            GROUP BY c.CampaignID, c.CampaignName, c.CampaignDescription, c.CreatedAt
            ORDER BY c.CreatedAt DESC
        """
        return execute_query(query)
    
    @staticmethod
    def get_campaign_by_id(campaign_id):
        query = "SELECT * FROM Campaigns WHERE CampaignID = ?"
        result = execute_query(query, [campaign_id])
        return result[0] if result else None
    
    @staticmethod
    def create_campaign(campaign_data):
        query = """
            INSERT INTO Campaigns (CampaignName, CampaignDescription, CreatedAt)
            VALUES (?, ?, GETDATE())
        """
        execute_query(query, [campaign_data['CampaignName'], campaign_data.get('CampaignDescription')], fetch_all=False)
        return True
    
    @staticmethod
    def update_campaign(campaign_id, campaign_data):
        query = """
            UPDATE Campaigns 
            SET CampaignName = ?, CampaignDescription = ?
            WHERE CampaignID = ?
        """
        execute_query(query, [campaign_data['CampaignName'], campaign_data.get('CampaignDescription'), campaign_id], fetch_all=False)
        return True
    
    @staticmethod
    def delete_campaign(campaign_id):
        """Delete campaign if no contacts or sequences are associated"""
        try:
            # Check if campaign has associated contacts or sequences
            check_query = """
                SELECT 
                    (SELECT COUNT(*) FROM Contacts WHERE CampaignID = ?) as ContactCount,
                    (SELECT COUNT(*) FROM Sequences WHERE CampaignID = ?) as SequenceCount
            """
            result = execute_query(check_query, [campaign_id, campaign_id])
            
            if result and (result[0]['ContactCount'] > 0 or result[0]['SequenceCount'] > 0):
                return {'success': False, 'message': 'Cannot delete campaign with associated contacts or sequences'}
            
            # Delete the campaign
            delete_query = "DELETE FROM Campaigns WHERE CampaignID = ?"
            execute_query(delete_query, [campaign_id], fetch_all=False)
            return {'success': True, 'message': 'Campaign deleted successfully'}
        except Exception as e:
            return {'success': False, 'message': f'Failed to delete campaign: {str(e)}'}
    
    @staticmethod
    def get_campaigns_count(search_term=None):
        """Get total count of campaigns for pagination"""
        try:
            query = "SELECT COUNT(*) as TotalCount FROM Campaigns WHERE 1=1"
            params = []
            
            if search_term:
                query += " AND CampaignName LIKE ?"
                params.append(f"%{search_term}%")
            
            result = execute_query(query, params)
            return result[0]['TotalCount'] if result else 0
        except Exception as e:
            print(f"Error getting campaigns count: {str(e)}")
            return 0
    
    @staticmethod
    def get_campaigns_paginated(page=1, page_size=20, search_term=None):
        """Get paginated campaigns - simplified without counts"""
        try:
            offset = (page - 1) * page_size
            
            query = """
                SELECT c.*, c.CreatedAt as CreatedDate
                FROM Campaigns c
                WHERE 1=1
            """
            params = []
            
            if search_term:
                query += " AND c.CampaignName LIKE ?"
                params.append(f"%{search_term}%")
            
            query += " ORDER BY c.CreatedAt DESC OFFSET ? ROWS FETCH NEXT ? ROWS ONLY"
            params.extend([offset, page_size])
            
            return execute_query(query, params) or []
        except Exception as e:
            print(f"Error getting paginated campaigns: {str(e)}")
            return []

    @staticmethod
    def get_campaign_performance(campaign_id):
        """Get campaign performance metrics including email status breakdown"""
        try:
            query = """
                SELECT 
                    COUNT(*) as TotalContacts,
                    SUM(CASE WHEN EmailStatus = 'Sent' THEN 1 ELSE 0 END) as SentCount,
                    SUM(CASE WHEN EmailStatus = 'Opened' THEN 1 ELSE 0 END) as OpenedCount,
                    SUM(CASE WHEN EmailStatus = 'Clicked' THEN 1 ELSE 0 END) as ClickedCount,
                    SUM(CASE WHEN EmailStatus = 'Bounced' THEN 1 ELSE 0 END) as BouncedCount,
                    SUM(CASE WHEN EmailStatus = 'Failed' THEN 1 ELSE 0 END) as FailedCount,
                    SUM(CASE WHEN EmailStatus = 'Replied' THEN 1 ELSE 0 END) as RepliedCount
                FROM Contacts
                WHERE CampaignID = ?
            """
            
            result = execute_query(query, [campaign_id])
            
            if result and len(result) > 0:
                data = result[0]
                total = data.get('TotalContacts', 0) or 0
                sent = data.get('SentCount', 0) or 0
                opened = data.get('OpenedCount', 0) or 0
                clicked = data.get('ClickedCount', 0) or 0
                bounced = data.get('BouncedCount', 0) or 0
                failed = data.get('FailedCount', 0) or 0
                replied = data.get('RepliedCount', 0) or 0
                
                return {
                    "TotalContacts": total,
                    "SentCount": sent,
                    "OpenedCount": opened,
                    "ClickedCount": clicked,
                    "BouncedCount": bounced,
                    "FailedCount": failed,
                    "RepliedCount": replied,
                    "OpenRate": round((opened / sent * 100), 2) if sent > 0 else 0,
                    "ClickRate": round((clicked / sent * 100), 2) if sent > 0 else 0,
                    "ReplyRate": round((replied / sent * 100), 2) if sent > 0 else 0,
                    "BounceRate": round((bounced / total * 100), 2) if total > 0 else 0,
                    "FailureRate": round((failed / total * 100), 2) if total > 0 else 0
                }
            
            # Return default metrics if no data
            return {
                "TotalContacts": 0,
                "SentCount": 0,
                "OpenedCount": 0,
                "ClickedCount": 0,
                "BouncedCount": 0,
                "FailedCount": 0,
                "RepliedCount": 0,
                "OpenRate": 0,
                "ClickRate": 0,
                "ReplyRate": 0,
                "BounceRate": 0,
                "FailureRate": 0
            }
        except Exception as e:
            print(f"Error getting campaign performance: {str(e)}")
            return {}

# Dashboard queries removed for optimization

class SequenceQueries:
    @staticmethod
    def get_all_sequences(contact_id=None):
        query = """
            SELECT s.*, 
                   c.FirstName, c.LastName, c.EmailAddress,
                   cmp.CampaignName
            FROM Sequences s
            INNER JOIN Contacts c ON s.ContactID = c.ContactID
            LEFT JOIN Campaigns cmp ON s.CampaignID = cmp.CampaignID
            WHERE 1=1
        """
        params = []
        
        if contact_id:
            query += " AND s.ContactID = ?"
            params.append(contact_id)
        
        query += " ORDER BY s.CreatedDate DESC"
        return execute_query(query, params if params else None)
    
    @staticmethod
    def get_sequence_emails(sequence_id):
        query = """
            SELECT el.*, s.ContactID, c.FirstName, c.LastName, c.EmailAddress
            FROM EmailLogs el
            INNER JOIN Sequences s ON el.SequenceID = s.SequenceID
            INNER JOIN Contacts c ON s.ContactID = c.ContactID
            WHERE el.SequenceID = ?
            ORDER BY el.StepNumber, el.GeneratedDate
        """
        return execute_query(query, [sequence_id])
    
    @staticmethod
    def get_sequence_detail(sequence_id):
        query = """
            SELECT s.*, c.FirstName, c.LastName, c.EmailAddress, cmp.CampaignName
            FROM Sequences s
            INNER JOIN Contacts c ON s.ContactID = c.ContactID
            LEFT JOIN Campaigns cmp ON s.CampaignID = cmp.CampaignID
            WHERE s.SequenceID = ?
        """
        result = execute_query(query, [sequence_id])
        return result[0] if result else None
    
    @staticmethod
    def get_sequences_count(search_term=None, status=None):
        """Get total count of sequences for pagination"""
        query = """
            SELECT COUNT(*) as TotalCount
            FROM Sequences s
            INNER JOIN Contacts c ON s.ContactID = c.ContactID
            LEFT JOIN Campaigns cmp ON s.CampaignID = cmp.CampaignID
            WHERE 1=1
        """
        params = []
        
        if search_term:
            query += " AND (c.FirstName LIKE ? OR c.LastName LIKE ? OR c.EmailAddress LIKE ?)"
            search_pattern = f"%{search_term}%"
            params.extend([search_pattern, search_pattern, search_pattern])
        
        if status:
            if status == 'Replied':
                query += " AND s.Replied = 1"
            elif status == 'OptedOut':
                query += " AND s.OptedOut = 1"
            elif status == 'Active':
                query += " AND s.Replied = 0 AND s.OptedOut = 0"
        
        result = execute_query(query, params)
        return result[0]['TotalCount'] if result else 0
    
    @staticmethod
    def get_sequences_paginated(page=1, page_size=20, search_term=None, status=None):
        """Get paginated sequences with optimized query"""
        offset = (page - 1) * page_size
        
        query = """
            SELECT s.*, 
                   c.FirstName, c.LastName, c.EmailAddress,
                   cmp.CampaignName
            FROM Sequences s
            INNER JOIN Contacts c ON s.ContactID = c.ContactID
            LEFT JOIN Campaigns cmp ON s.CampaignID = cmp.CampaignID
            WHERE 1=1
        """
        params = []
        
        if search_term:
            query += " AND (c.FirstName LIKE ? OR c.LastName LIKE ? OR c.EmailAddress LIKE ?)"
            search_pattern = f"%{search_term}%"
            params.extend([search_pattern, search_pattern, search_pattern])
        
        if status:
            if status == 'Replied':
                query += " AND s.Replied = 1"
            elif status == 'OptedOut':
                query += " AND s.OptedOut = 1"
            elif status == 'Active':
                query += " AND s.Replied = 0 AND s.OptedOut = 0"
        
        query += " ORDER BY s.CreatedDate DESC OFFSET ? ROWS FETCH NEXT ? ROWS ONLY"
        params.extend([offset, page_size])
        
        return execute_query(query, params)
    
    # Keep your existing methods and add the new ones above


    @staticmethod
    def get_thread_emails(thread_id):
        query = """
            SELECT el.*, s.ContactID, c.FirstName, c.LastName, c.EmailAddress
            FROM EmailLogs el
            INNER JOIN Sequences s ON el.SequenceID = s.SequenceID
            INNER JOIN Contacts c ON s.ContactID = c.ContactID
            WHERE s.ThreadID = ?
            ORDER BY el.GeneratedDate
        """
        return execute_query(query, [thread_id])
    
    @staticmethod
    def pause_sequence(sequence_id):
        query = """
            UPDATE EmailLogs 
            SET EmailStatus = 'Paused'
            WHERE SequenceID = ? AND EmailStatus = 'Generated'
        """
        execute_query(query, [sequence_id], fetch_all=False)
        return True
    
    @staticmethod
    def resume_sequence(sequence_id):
        query = """
            UPDATE EmailLogs 
            SET EmailStatus = 'Generated'
            WHERE SequenceID = ? AND EmailStatus = 'Paused'
        """
        execute_query(query, [sequence_id], fetch_all=False)
        return True
    
    @staticmethod
    def retry_failed_email(email_log_id):
        query = """
            UPDATE EmailLogs 
            SET EmailStatus = 'Generated', FailureReason = NULL
            WHERE EmailLogID = ?
        """
        execute_query(query, [email_log_id], fetch_all=False)
        return True
    
    @staticmethod
    def update_email_status(email_log_id, status):
        query = """
            UPDATE EmailLogs 
            SET EmailStatus = ?, LastUpdated = GETDATE()
            WHERE EmailLogID = ?
        """
        execute_query(query, [status, email_log_id], fetch_all=False)
        return True
    

