
"use client";

import { useState } from "react";

interface PropertyImageGalleryProps {
    images?: string[];
    title: string;
}

export default function PropertyImageGallery({
    images,
    title
}: PropertyImageGalleryProps) {

    const fallbackImage =
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200";

    const allImages =
        images && images.length > 0
            ? images.map((image) => `http://localhost:3000${image}`)
            : [fallbackImage];

    const [selectedImage, setSelectedImage] = useState(allImages[0]);

    return (
        <div className="mt-6">
            <div className="h-80 overflow-hidden rounded-xl bg-gray-200">
                <img
                    src={selectedImage}
                    alt={title}
                    className="h-full w-full object-cover"
                />
            </div>

            {allImages.length > 1 && (
                <div className="mt-3 flex gap-3 overflow-x-auto">
                    {allImages.map((image, index) => (
                        <button
                            key={index}
                            onClick={() => setSelectedImage(image)}
                            className={`h-20 w-28 shrink-0 overflow-hidden rounded-lg border-2 ${
                                selectedImage === image
                                    ? "border-blue-600"
                                    : "border-transparent"
                            }`}
                        >
                            <img
                                src={image}
                                alt={`${title} image ${index + 1}`}
                                className="h-full w-full object-cover"
                            />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
