from queries import CampaignQueries

class CampaignService:
    @staticmethod
    def get_all_campaigns():
        """Get all campaigns with stats"""
        return CampaignQueries.get_all_campaigns()
    
    @staticmethod
    def get_campaign(campaign_id):
        """Get specific campaign by ID"""
        return CampaignQueries.get_campaign_by_id(campaign_id)
    
    @staticmethod
    def create_campaign(campaign_data):
        """Create new campaign"""
        return CampaignQueries.create_campaign(campaign_data)
    
    @staticmethod
    def update_campaign(campaign_id, campaign_data):
        """Update existing campaign"""
        return CampaignQueries.update_campaign(campaign_id, campaign_data)
    
    @staticmethod
    def delete_campaign(campaign_id):
        """Delete campaign"""
        return CampaignQueries.delete_campaign(campaign_id)