const API_BASE_URL = 'http://localhost:3000/api';


export const login = async (user, password) => {
    const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        },
        body: JSON.stringify({
            email: user,
            password: password,
        })
    });
    const data = await response.json();
    console.log(data);
    return data;
};
