
const API_URL = 'https://agirishine.onrender.com/api';

// Get authentication headers
const getAuthHeaders = (includeContentType = true) => {
  const token = localStorage.getItem('access_token');

  const headers = {
    Accept: 'application/json',
  };

  if (includeContentType) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

// Refresh access token
let refreshPromise = null;

const refreshAccessToken = async () => {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const refreshToken = localStorage.getItem('refresh_token');

    if (!refreshToken) {
      throw new Error('Your session has expired. Please log in again.');
    }

    const response = await fetch(`${API_URL}/token/refresh/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        refresh: refreshToken,
      }),
    });

    if (!response.ok) {
      throw new Error('Session expired. Please log in again.');
    }

    const data = await response.json();

    if (!data.access) {
      throw new Error('Unable to refresh your session.');
    }

    localStorage.setItem('access_token', data.access);

    return data.access;
  })();

  try {
    return await refreshPromise;
  } catch (error) {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');

    throw error;
  } finally {
    refreshPromise = null;
  }
};

// Handle API responses
const handleResponse = async (
  response,
  defaultMessage = 'Something went wrong.'
) => {
  if (response.status === 204) {
    return null;
  }

  let data = {};

  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    const message =
      data.detail ||
      data.message ||
      data.error ||
      (typeof data === 'string' ? data : null) ||
      defaultMessage;

    throw new Error(
      typeof message === 'string'
        ? message
        : JSON.stringify(message)
    );
  }

  return data;
};

// Main API request function
const apiRequest = async (endpoint, options = {}, retry = true) => {
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...getAuthHeaders(!isFormData),
    ...options.headers,
  };

  const makeRequest = async () => {
    return fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });
  };

  try {
    let response = await makeRequest();

    // Refresh expired access token and retry once
    if (response.status === 401 && retry) {
      try {
        const newAccessToken = await refreshAccessToken();

        headers.Authorization = `Bearer ${newAccessToken}`;

        response = await fetch(`${API_URL}${endpoint}`, {
          ...options,
          headers,
        });
      } catch (error) {
        throw new Error('Your session has expired. Please log in again.');
      }
    }

    return response;
  } catch (error) {
    console.error(`API request failed (${endpoint}):`, error);
    throw error;
  }
}; 

// PRODUCE

export const getProduce = async () => {
  const response = await apiRequest('/produce/');
  return handleResponse(response, 'Failed to fetch produce.');
};

export const createProduce = async (produceData) => {
  const response = await apiRequest('/produce/', {
    method: 'POST',
    body:
      produceData instanceof FormData
        ? produceData
        : JSON.stringify(produceData),
  });

  return handleResponse(response, 'Failed to create produce.');
};

export const getProduceById = async (id) => {
  const response = await apiRequest(`/produce/${id}/`);
  return handleResponse(response, 'Failed to fetch produce details.');
};

export const updateProduce = async (id, produceData) => {
  const response = await apiRequest(`/produce/${id}/`, {
    method: 'PUT',
    body:
      produceData instanceof FormData
        ? produceData
        : JSON.stringify(produceData),
  });

  return handleResponse(response, 'Failed to update produce.');
};

export const deleteProduce = async (id) => {
  const response = await apiRequest(`/produce/${id}/`, {
    method: 'DELETE',
  });

  return handleResponse(response, 'Failed to delete produce.');
};

// ORDERS

export const createOrder = async (orderData) => {
  const response = await apiRequest('/orders/create/', {
    method: 'POST',
    body: JSON.stringify(orderData),
  });

  return handleResponse(response, 'Failed to submit order.');
};

export const getOrders = async () => {
  const response = await apiRequest('/orders/');
  return handleResponse(response, 'Failed to fetch orders.');
};

export const updateOrderStatus = async (orderId, status) => {
  const response = await apiRequest(`/orders/${orderId}/status/`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });

  return handleResponse(response, 'Failed to update order status.');
};

// NOTIFICATIONS

export const getNotifications = async () => {
  const response = await apiRequest('/notifications/');
  return handleResponse(response, 'Failed to fetch notifications.');
};

export const getUnreadNotificationCount = async () => {
  const response = await apiRequest('/notifications/unread-count/');
  return handleResponse(response, 'Failed to fetch unread notifications.');
};

export const markNotificationAsRead = async (notificationId) => {
  const response = await apiRequest(
    `/notifications/${notificationId}/read/`,
    {
      method: 'PATCH',
    }
  );

  return handleResponse(response, 'Failed to mark notification as read.');
};

// M-PESA PAYMENTS

export const initiateMpesaPayment = async (orderId, phoneNumber) => {
  const response = await apiRequest('/payments/mpesa/', {
    method: 'POST',
    body: JSON.stringify({
      order_id: orderId,
      phone_number: phoneNumber,
    }),
  });

  return handleResponse(
    response,
    'Failed to initiate M-Pesa payment.'
  );
};
