from flask import Blueprint, request, jsonify
from app.models import User, Meal, Attendance, Wastage
from app.services import opt_out_student
from app import db
from datetime import datetime, date

main = Blueprint('main', __name__)

@main.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    
    # Simple mock authentication logic for demo purposes
    # In a real app, this would check password hashes
    if not email or not password:
        return jsonify({'error': 'Missing credentials'}), 400

    user_query = User.query
    if 'student' in email:
        user = user_query.filter(User.username.like('%Student%')).first()
    elif 'staff' in email:
        user = user_query.filter(User.username.like('%Staff%')).first()
    else:
        return jsonify({'error': 'Invalid credentials'}), 401

    if user and password == 'pass': # Mock password check
        return jsonify({
            'id': str(user.id),
            'name': user.username,
            'role': user.role.lower()
        })
    
    return jsonify({'error': 'Invalid credentials'}), 401

@main.route('/api/menu', methods=['GET'])
def get_menu():
    meals = Meal.query.all()
    # Mock calorie data since it's not in the model
    mock_calories = {'Breakfast': 300, 'Lunch': 500, 'Dinner': 450, 'Snacks': 150}
    
    items = []
    for meal in meals:
        items.append({
            'id': str(meal.id),
            'name': meal.name, # Using simplified name mapping for now
            'category': meal.name, # Assuming meal name maps to category
            'calories': mock_calories.get(meal.name, 0)
        })
        
    return jsonify({
        'date': datetime.now().strftime('%Y-%m-%d'),
        'items': items
    })

@main.route('/api/opt-out', methods=['POST'])
def opt_out():
    data = request.get_json()
    user_id = data.get('userId')
    meal_ids = data.get('mealIds')
    
    if not user_id or not meal_ids:
        return jsonify({'error': 'Missing data'}), 400
        
    # Translate meal IDs to names for the service
    # Ideally service should take IDs, but it takes names currently. 
    # Let's quickly fetch names.
    success_count = 0
    errors = []
    
    for m_id in meal_ids:
        meal = Meal.query.get(int(m_id))
        if meal:
            success, msg = opt_out_student(int(user_id), meal.name)
            if success:
                success_count += 1
            else:
                errors.append(f"{meal.name}: {msg}")
    
    if success_count == len(meal_ids):
        return jsonify({'message': 'Opt-out successful'}), 200
    else:
        return jsonify({'message': 'Partial success or failure', 'errors': errors}), 400

@main.route('/api/dashboard/stats', methods=['GET'])
def get_stats():
    # Mock wastage data tailored to be a list
    # Return mock data similar to what frontend expects
    mock_wastage = []
    for i in range(7):
        d = datetime.now()
        # d = d - timedelta(days=(6-i)) # Need to import timedelta if used
        # Simulating simplified mock response structure
        mock_wastage.append({
            'date': f"Day {i+1}",
            'amountKg': 10 + i * 2
        })
        
    return jsonify(mock_wastage)

@main.route('/api/headcount', methods=['GET'])
def get_headcount():
    # Calculate real headcount: Total Students - Opted Out Students for today's meals
    today = datetime.now().date()
    # today = date(2025, 1, 14) # Force date for testing if needed
    
    total_students = User.query.filter_by(role='Student').count()
    meals = Meal.query.all()
    
    headcount_data = []
    for meal in meals:
        opt_outs = Attendance.query.filter_by(meal_id=meal.id, date=today, status='OPT_OUT').count()
        headcount = total_students - opt_outs
        # Ensure non-negative (though logic implies it won't be)
        headcount = max(0, headcount)
        
        headcount_data.append({
            'meal': meal.name,
            'count': headcount,
            'total': total_students,
            'opt_outs': opt_outs
        })
        
    return jsonify(headcount_data)
