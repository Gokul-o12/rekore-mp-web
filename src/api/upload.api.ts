import client from "./client";
import type { ApiResponse } from "@/types";

export const uploadApi = {
  /**
   * Upload a file to the server.
   * Returns the public HTTP path/URL of the saved image.
   */
  uploadImage: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await client.post<ApiResponse<string>>(
      "/marketplace/upload/image",
      formData,
      { 
        headers: { 
          "Content-Type": "multipart/form-data" 
        } 
      }
    );

    if (!res.data.success || !res.data.data) {
      throw new Error(res.data.message || "Image upload failed");
    }

    return res.data.data;
  },
};
