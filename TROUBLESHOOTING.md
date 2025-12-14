# Troubleshooting Registration Issues

## Common Registration Errors

### 1. "Registration failed" - Generic Error

**Possible Causes:**
- Backend server not running
- MongoDB not connected
- Network/CORS issues
- Validation errors

**Solutions:**

1. **Check Backend Server:**
   ```bash
   cd backend
   npm start
   ```
   Look for "MongoDB Connected" and "Server running on port 5000"

2. **Check MongoDB:**
   ```powershell
   Get-Service MongoDB
   ```
   Should show "Running"

3. **Check Browser Console:**
   - Open Developer Tools (F12)
   - Go to Console tab
   - Look for error messages
   - Check Network tab for failed requests

4. **Check Backend Console:**
   - Look at the terminal where backend is running
   - Check for error messages when you try to register

### 2. "User already exists" / "Email already registered"

**Solution:**
- Try a different email or username
- Or delete the existing user from MongoDB

### 3. "Password must be at least 6 characters"

**Solution:**
- Use a password with 6 or more characters

### 4. "Username must be at least 3 characters"

**Solution:**
- Use a username with 3 or more characters

### 5. MongoDB Connection Error

**Solution:**
1. Make sure MongoDB is running
2. Check your MONGO_URI in backend/.env:
   ```
   MONGO_URI=mongodb://127.0.0.1:27017/todo_app
   ```

### 6. CORS Error

**Solution:**
- Make sure backend CORS is enabled (it should be)
- Check that frontend is calling the correct API URL
- Default: `http://localhost:5000`

## Debugging Steps

1. **Open Browser Console (F12)**
   - Check for any JavaScript errors
   - Look at Network tab to see the actual request/response

2. **Check Backend Logs**
   - The backend should log: `POST /api/auth/register`
   - Check for any error messages

3. **Test API Directly:**
   ```powershell
   $body = @{
       username = "testuser"
       email = "test@example.com"
       password = "password123"
   } | ConvertTo-Json

   Invoke-WebRequest -Uri http://localhost:5000/api/auth/register -Method POST -Headers @{"Content-Type"="application/json"} -Body $body
   ```

4. **Check if User Already Exists:**
   - Try registering with a completely new email and username
   - Make sure email format is valid (e.g., user@example.com)

## Still Having Issues?

1. Restart both backend and frontend servers
2. Clear browser localStorage
3. Check that all required fields are filled
4. Verify MongoDB is running and accessible


