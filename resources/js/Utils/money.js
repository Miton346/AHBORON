export const formatTaka = (amount) =>
    '৳' + Number(amount || 0).toLocaleString('bn-BD', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
