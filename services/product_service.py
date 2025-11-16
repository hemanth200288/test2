from queries import ProductQueries

class ProductService:
    @staticmethod
    def get_all_products():
        """Get all products with stats"""
        return ProductQueries.get_all_products()
    
    @staticmethod
    def get_product(product_id):
        """Get specific product by ID"""
        return ProductQueries.get_product_by_id(product_id)
    
    @staticmethod
    def create_product(product_data):
        """Create new product"""
        return ProductQueries.create_product(product_data)
    
    @staticmethod
    def update_product(product_id, product_data):
        """Update existing product"""
        return ProductQueries.update_product(product_id, product_data)
    
    @staticmethod
    def delete_product(product_id):
        """Delete product"""
        return ProductQueries.delete_product(product_id)