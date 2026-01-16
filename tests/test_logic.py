import unittest
from unittest.mock import patch
from datetime import datetime, date
import os
import sys
from sqlalchemy import inspect

# Add project root to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.services import can_opt_out, opt_out_student
from app import create_app, db
from app.models import User, Meal, Attendance

class TestMessLogic(unittest.TestCase):
    
    @patch('app.services.datetime')
    def test_opt_out_timing(self, mock_datetime):
        # Test Breakfast (8:00)
        # 6:30 AM -> OK
        mock_datetime.now.return_value = datetime(2025, 1, 14, 6, 30, 0)
        self.assertTrue(can_opt_out('Breakfast'))
        
        # 7:15 AM -> Late
        mock_datetime.now.return_value = datetime(2025, 1, 14, 7, 15, 0)
        self.assertFalse(can_opt_out('Breakfast'))

    def test_db_tables(self):
        app = create_app()
        with app.app_context():
            inspector = inspect(db.engine)
            tables = inspector.get_table_names()
            self.assertIn('user', tables)
            self.assertIn('meal', tables)
            self.assertIn('attendance', tables)
            self.assertIn('wastage', tables)

    # Note: testing opt_out_student requires an active DB with data (Meals, Users).
    # We will skip full integration test for now to keep it simple, 
    # relying on table creation and logic unit test.

if __name__ == '__main__':
    unittest.main()
