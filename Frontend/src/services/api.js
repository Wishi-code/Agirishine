
const API_URL = 'http://127.0.0.1:8000/api';

// Prevent multiple simultaneous requests from refreshing the token separately.
let refreshPromise = null;

// Get authentication headers.
const getAuthHeaders = (includeContentType = true) => {
  const token = localStorage.getItem('access_token');

  return {
    ...(includeContentType && {
      'Content-Type': 'application/json',
    }),
    ...(token && {
      Authorization: `Bearer ${token}`,
    }),
  };
};

// Convert API errors into readable messages.
const getErrorMessage = (data, defaultMessage) => {
  if (typeof data === 'string') return data;

  if (data && typeof data === 'object') {
    return Object.values(data)
      .flat(Infinity)
      .map((item) =>
        typeof item === 'string' ? item : JSON.stringify(item)
      )
      .join(' ') || defaultMessage;
  }

  return defaultMessage;
};

// Parse API responses, including empty responses.
const handleResponse = async (response, defaultMessage) => {
  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(getErrorMessage(data, defaultMessage));
  }

  return data;
};

// Clear expired or invalid login details.
const clearSession = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('user');
};

// Automatically obtain a new access token.
const refreshAccessToken = async () => {
  // Reuse an ongoing refresh request if one already exists.
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const refreshToken = localStorage.getItem('refresh_token');

    if (!refreshToken) {
      clearSession();
      return false;
    }

    try {
      const response = await fetch(`${API_URL}/token/refresh/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          refresh: refreshToken,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.access) {
        clearSession();
        return false;
      }

      // Save the newly issued access token.
      localStorage.setItem('access_token', data.access);

      // Also save a rotated refresh token if Django returns one.
      if (data.refresh) {
        localStorage.setItem('refresh_token', data.refresh);
      }

      return true;
    } catch (error) {
      console.error('Token refresh failed:', error);
      clearSession();
      return false;
    }
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
};

// Send API requests and automatically retry after refreshing an expired token.
const apiRequest = async (
  endpoint,
  options = {},
  requiresAuth = true
) => {
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData
      ? {}
      : { 'Content-Type': 'application/json' }),
    ...(requiresAuth ? getAuthHeaders(false) : {}),
    ...options.headers,
  };

  let response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // If the access token has expired, refresh it and retry once.
  if (response.status === 401 && requiresAuth) {
    const refreshed = await refreshAccessToken();

    if (!refreshed) {
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }

      throw new Error('Your session has expired. Please log in again.');
    }

    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        ...(isFormData
          ? {}
          : { 'Content-Type': 'application/json' }),
        ...getAuthHeaders(false),
        ...options.headers,
      },
    });

    // Do not retry indefinitely if the new token is also rejected.
    if (response.status === 401) {
      clearSession();

      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }

      throw new Error('Your session is invalid. Please log in again.');
    }
  }

  return response;
};

// GET all produce (public endpoint).
export const getProduce = async () => {
  try {
    const response = await apiRequest('/produce/', {}, false);

    return await handleResponse(response, 'Failed to fetch produce.');
  } catch (error) {
    console.error('Error fetching produce:', error);
    throw error;
  }
};

// CREATE produce (Farmer only).
export const createProduce = async (produceData) => {
  try {
    const isFormData = produceData instanceof FormData;

    const response = await apiRequest('/produce/', {
      method: 'POST',
      body: isFormData
        ? produceData
        : JSON.stringify(produceData),
    });

    return await handleResponse(response, 'Failed to add produce.');
  } catch (error) {
    console.error('Error creating produce:', error);
    throw error;
  }
};

// GET one produce item (public endpoint).
export const getProduceById = async (id) => {
  try {
    const response = await apiRequest(`/produce/${id}/`, {}, false);

    return await handleResponse(
      response,
      'Failed to fetch product details.'
    );
  } catch (error) {
    console.error('Error fetching product details:', error);
    throw error;
  }
};

// CREATE an order (Buyer only).
export const createOrder = async (orderData) => {
  try {
    const response = await apiRequest('/orders/', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });

    return await handleResponse(response, 'Failed to place order.');
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
};

// UPDATE order status (Farmer only).
export const updateOrderStatus = async (orderId, newStatus) => {
  try {
    const response = await apiRequest(
      `/orders/${orderId}/status/`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          status: newStatus,
        }),
      }
    );

    return await handleResponse(
      response,
      'Failed to update order status.'
    );
  } catch (error) {
    console.error('Error updating order status:', error);
    throw error;
  }
};

// GET orders belonging to the logged-in user.
export const getOrders = async () => {
  try {
    const response = await apiRequest('/orders/');

    return await handleResponse(response, 'Failed to fetch orders.');
  } catch (error) {
    console.error('Error fetching orders:', error);
    throw error;
  }
};

// DELETE produce (listing owner only).
export const deleteProduce = async (productId) => {
  try {
    const response = await apiRequest(`/produce/${productId}/`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      await handleResponse(response, 'Failed to delete produce.');
    }

    return true;
  } catch (error) {
    console.error('Error deleting produce:', error);
    throw error;
  }
};

// UPDATE produce (listing owner only).
export const updateProduce = async (productId, produceData) => {
  try {
    const isFormData = produceData instanceof FormData;

    const response = await apiRequest(
      `/produce/${productId}/`,
      {
        method: 'PUT',
        body: isFormData
          ? produceData
          : JSON.stringify(produceData),
      }
    );

    return await handleResponse(response, 'Failed to update produce.');
  } catch (error) {
    console.error('Error updating produce:', error);
    throw error;
  }
};
