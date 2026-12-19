
import { useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import "../../public/styles/PhotoCropModal.css";

const createCroppedImage = (imageSrc, pixelCrop) => {
    return new Promise((resolve, reject) => {
        const image = new Image();

        image.onload = () => {
            try {
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");

                canvas.width = Math.round(pixelCrop.width);
                canvas.height = Math.round(pixelCrop.height);

                ctx.drawImage(
                    image,
                    pixelCrop.x,
                    pixelCrop.y,
                    pixelCrop.width,
                    pixelCrop.height,
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );

                // Convert cropped image into Base64 Data URL
                const croppedImage = canvas.toDataURL(
                    "image/jpeg",
                    0.9
                );

                resolve(croppedImage);

            } catch (error) {
                reject(error);
            }
        };

        image.onerror = () => {
            reject(new Error("Unable to load image"));
        };

        image.src = imageSrc;
    });
};

function PhotoCropModal({ image, onClose, onSave }) {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
    const [saving, setSaving] = useState(false);

    const onCropComplete = useCallback((_, croppedPixels) => {
        setCroppedAreaPixels(croppedPixels);
    }, []);

    const handleSave = async () => {
        if (!croppedAreaPixels || saving) return;

        try {
            setSaving(true);

            const croppedImage = await createCroppedImage(
                image,
                croppedAreaPixels
            );

            onSave(croppedImage);

        } catch (error) {
            console.error("Crop error:", error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="crop-modal-overlay">
            <div className="crop-modal">

                <div className="crop-header d-flex justify-content-center">
                    <h2>Crop your photo</h2>
                </div>

                <p className="crop-description text-center">
                    For best results, use a PNG or JPG image at least 300 × 300px.
                </p>

                <div className="crop-container bg-transparent">
                    <Cropper
                        image={image}
                        crop={crop}
                        zoom={zoom}
                        aspect={1}
                        cropShape="round"
                        showGrid={false}
                        cropSize={{ width: 280, height: 280 }}
                        objectFit="cover"
                        onCropChange={setCrop}
                        onZoomChange={setZoom}
                        onCropComplete={onCropComplete}
                    />
                </div>

                <div className="crop-zoom">

                    <img
                        src="/assets/Image.svg"
                        className="img-1"
                        alt=""
                    />

                    <input
                        type="range"
                        min={1}
                        max={3}
                        step={0.1}
                        value={zoom}
                        onChange={(e) =>
                            setZoom(Number(e.target.value))
                        }
                    />

                    <img
                        src="/assets/Image.svg"
                        alt=""
                        className="img-2"
                    />

                </div>

                <div className="crop-actions">

                    <button
                        className="crop-cancel"
                        onClick={onClose}
                        disabled={saving}
                    >
                        Cancel
                    </button>

                    <button
                        className="crop-save"
                        onClick={handleSave}
                        disabled={!croppedAreaPixels || saving}
                    >
                        {saving ? "Saving..." : "Save Photo"}
                    </button>

                </div>

            </div>
        </div>
    );
}

export default PhotoCropModal;
