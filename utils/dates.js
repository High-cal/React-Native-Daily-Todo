const format = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

export const getToday = () => format (new  Date());

export const getTomorrow = () => {
    const now = new Date();
    return format(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
};