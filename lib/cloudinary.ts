//new: makes photos small and fast  


// Adds Cloudinary transformations to a URL:
// f_auto = best format (WebP/AVIF), q_auto = smart compression, w_ = width
export function cldUrl(url: string, width: number) {
  // Local files (/products/x.webp) are returned untouched
  if (!url.includes("/res.cloudinary.com/") || !url.includes("/upload/")) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`);
}