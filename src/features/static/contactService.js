import { apiRequest } from "../../lib/axiosInstance";

export const createContact = ({ name, phoneNumber, message }) =>
  apiRequest({
    url: "/contact",
    method: "POST",
    data: { name, phoneNumber, message },
  });
