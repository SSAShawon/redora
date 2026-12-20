const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

/**
 * Center-crops the selected image to a square, downscales it and returns a
 * compressed JPEG data URL (keeps the upload payload small).
 */
export function resizeImageToJpegDataUrl(
  file: File,
  size = 512
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () =>
      reject(new Error("Could not read the selected image."));

    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Could not read the selected image."));
        return;
      }

      const image = new Image();

      image.onerror = () =>
        reject(new Error("Please select a valid image file."));

      image.onload = () => {
        const width = image.naturalWidth || image.width;
        const height = image.naturalHeight || image.height;
        const minSide = Math.min(width, height);

        if (!minSide) {
          reject(new Error("Please select a valid image file."));
          return;
        }

        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;

        const context = canvas.getContext("2d");

        if (!context) {
          reject(
            new Error("Image processing is not supported in this browser.")
          );
          return;
        }

        context.drawImage(
          image,
          (width - minSide) / 2,
          (height - minSide) / 2,
          minSide,
          minSide,
          0,
          0,
          size,
          size
        );

        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };

      image.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}

/**
 * Compresses the selected image and uploads it to imgBB through the REDORA
 * backend. Returns the hosted image URL that is stored on the user profile.
 */
export async function uploadAvatarImage(
  file: File,
  size = 512
): Promise<string> {
  const dataUrl = await resizeImageToJpegDataUrl(file, size);

  const response = await fetch(`${API_URL}/api/upload/avatar`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ image: dataUrl }),
  });

  const payload = await response.json().catch(() => null);
  const url = payload?.data?.url;

  if (
    !response.ok ||
    !payload?.success ||
    typeof url !== "string" ||
    !url
  ) {
    throw new Error(
      payload?.message || "Image upload failed. Please try again."
    );
  }

  return url;
}
