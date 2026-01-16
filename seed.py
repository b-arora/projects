from app import create_app, db
from app.models import User, Meal, Attendance
from datetime import time, datetime

app = create_app()

with app.app_context():
    db.drop_all()
    db.create_all()
    
    # Create Users
    student = User(username='John Student', role='Student')
    staff = User(username='Admin Staff', role='Staff')
    db.session.add(student)
    db.session.add(staff)
    
    # Create Meals
    # Ensure times are relevant for testing logic
    # Breakfast 8am, Lunch 1pm, Dinner 8pm
    breakfast = Meal(name='Breakfast', start_time=time(8, 0))
    lunch = Meal(name='Lunch', start_time=time(13, 0))
    dinner = Meal(name='Dinner', start_time=time(20, 0))
    
    db.session.add(breakfast)
    db.session.add(lunch)
    db.session.add(dinner)
    
    # Add a meal that is < 1 hour away for testing blockage
    from datetime import datetime, timedelta
    now = datetime.now()
    urgent_time = (now + timedelta(minutes=30)).time()
    urgent_meal = Meal(name='Urgent Meal', start_time=urgent_time)
    db.session.add(urgent_meal)
    
    db.session.commit()
    print("Database seeded!")
