# Frontend Integration Notes

- Set frontend environment variable REACT_APP_API_URL to backend base, e.g. http://localhost:5000/api
- Update any hardcoded endpoints in frontend services to use that env variable.

Example (React service):
```js
const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
fetch(`${API}/auth/login`, { method:'POST', body: JSON.stringify({email,password}) })
```
