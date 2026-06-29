#!/bin/bash
echo "Starting StudySprint..."
echo ""
echo "Starting Django backend on :8000"
cd backend && python manage.py runserver &
BACKEND_PID=$!
echo ""
sleep 2
echo "Starting React frontend on :3000"
cd ../frontend && npm start &
FRONTEND_PID=$!
echo ""
echo "StudySprint running!"
echo "  Frontend: http://localhost:3000"
echo "  Backend:  http://localhost:8000"
echo ""
echo "Press Ctrl+C to stop both servers."
wait $BACKEND_PID $FRONTEND_PID
