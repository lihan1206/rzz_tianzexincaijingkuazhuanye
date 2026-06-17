const BASE_URL = window.location.origin + "/api";

const API = {
    async request(url, options = {}) {
        const defaultHeaders = {
            'Content-Type': 'application/json',
        };

        const config = {
            ...options,
            headers: {
                ...defaultHeaders,
                ...options.headers
            }
        };

        try {
            const response = await fetch(`${BASE_URL}${url}`, config);
            if (response.status === 401) {
                sessionStorage.removeItem("user");
                window.location.href = "index.html";
                throw new Error("登录已过期，请重新登录");
            }
            
            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.message || "请求失败，请稍后重试");
            }
            return result;
        } catch (error) {
            console.error("API请求发生异常:", error);
            throw error;
        }
    },

    get(url, params = {}) {
        const query = Object.keys(params)
            .map(k => encodeURIComponent(k) + '=' + encodeURIComponent(params[k]))
            .join('&');
        const finalUrl = query ? `${url}?${query}` : url;
        return this.request(finalUrl, { method: 'GET' });
    },

    post(url, data = {}, params = {}) {
        const query = Object.keys(params)
            .map(k => encodeURIComponent(k) + '=' + encodeURIComponent(params[k]))
            .join('&');
        const finalUrl = query ? `${url}?${query}` : url;
        return this.request(finalUrl, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
};

// 公用格式化工具方法
function formatMoney(value) {
    if (value === null || value === undefined) return "";
    return new Intl.NumberFormat('zh-CN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(value);
}

function formatDate(dateValue) {
    if (!dateValue) return "";
    const date = new Date(dateValue);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${d} ${hh}:${mm}`;
}
