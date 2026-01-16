from datetime import datetime
from app import db
from app.models import Attendance, Meal

def can_opt_out(meal_name):
    """
    Checks if the current time is > 1 hour before the meal's start time using DB.
    """
    # Fetch meal from DB to get real start_time
    # We need to run this within app context/session context usage in route
    meal = Meal.query.filter_by(name=meal_name).first()
    if not meal:
        return False
        
    start_time = meal.start_time
    now = datetime.now()
    
    # Construct meal datetime for today
    meal_time = now.replace(hour=start_time.hour, minute=start_time.minute, second=start_time.second, microsecond=0)
    
    # If meal time has passed for today, maybe we are opting out for tomorrow? 
    # Logic usually assumes 'upcoming meal'. 
    # If meal is at 8 AM and it's 10 AM, we can't opt out for today. 
    # If it's 1 AM, we can.
    
    # Calculate time difference
    time_to_meal = meal_time - now
    
    # > 1 hour (3600 seconds)
    # If time_to_meal is negative, it's already passed, so return False
    if time_to_meal.total_seconds() < 0:
         return False
         
    return time_to_meal.total_seconds() > 3600

def opt_out_student(user_id, meal_name):
    """
    Opts out a student from a meal if allowed.
    Returns (Success: bool, Message: str)
    """
    if not can_opt_out(meal_name):
        return False, "Too late to opt out or invalid meal."
    
    meal = Meal.query.filter_by(name=meal_name).first()
    if not meal:
        return False, "Meal not found in database."

    today = datetime.now().date()
    attendance = Attendance.query.filter_by(user_id=user_id, meal_id=meal.id, date=today).first()
    
    if attendance:
        attendance.status = 'OPT_OUT'
    else:
        # Create new record as OPT_OUT
        attendance = Attendance(user_id=user_id, meal_id=meal.id, date=today, status='OPT_OUT')
        db.session.add(attendance)
    
    try:
        db.session.commit()
        return True, "Opt-out successful."
    except Exception as e:
        db.session.rollback()
        return False, str(e)

def get_current_meal():
    # Simple logic to find the next approaching meal or currently active one
    # For now, return first meal found or None
    return 'Lunch' 

def mark_attendance(user_id, meal_name):
    return True, "Marked"
