import { ImageUploadError, prepareImageForUpload, uploadImage } from "@/lib/image-upload";
import {useRouter} from "next/navigation";
import {useToast} from "@/hooks/useToast";
import React, {useState} from "react";
import {THeroLayout, THeroProps, TImageStyle} from "@/types/hero";


export const useHeroForm = ({ initialData }: { initialData?: THeroProps }) => {
    const router = useRouter();
    const { toast, showToast, hideToast } = useToast();

    const [title, setTitle] = useState(initialData?.title || "Prawdziwa zmiana\nzaczyna się od\n*zrozumienia*");
    const [subtitle, setSubtitle] = useState(initialData?.subtitle || "...nie od oceniania, ale od uważnego przyjrzenia się temu, co dzieje się tu i teraz.");
    const [layout, setLayout] = useState<THeroLayout>(initialData?.layout || "TEXT_LEFT");
    const [imageStyle, setImageStyle] = useState<TImageStyle>(initialData?.imageStyle || "HORIZONTAL");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string>(initialData?.imageUrl || "/photo-horizontal.jpg");
    const [showPrimaryButton, setShowPrimaryButton] = useState<boolean>(initialData?.showPrimaryButton ?? true);
    const [primaryButtonText, setPrimaryButtonText] = useState(initialData?.primaryButtonText || "Poznaj moje podejście");
    const [primaryButtonLink, setPrimaryButtonLink] = useState(initialData?.primaryButtonLink || "/#o-mnie");
    const [showZnanyLekarz, setShowZnanyLekarz] = useState<boolean>(initialData?.showZnanyLekarz ?? true);

    const [isLoading, setIsLoading] = useState(false);
    const isEditMode = !!initialData?.id;

    const [isPreparingImage, setIsPreparingImage] = useState(false);

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = e.target;
        const file = input.files?.[0];
        // Reset so picking the same file again (e.g. after an error) still fires onChange.
        input.value = "";
        if (!file) return;

        // Prepare right away (HEIC conversion, downscaling) so problems show up on selection,
        // with a readable message, instead of failing silently on save.
        setIsPreparingImage(true);
        try {
            const prepared = await prepareImageForUpload(file);
            setImageFile(prepared);
            setPreviewUrl((old) => {
                if (old.startsWith("blob:")) URL.revokeObjectURL(old);
                return URL.createObjectURL(prepared);
            });
        } catch (error) {
            showToast(error instanceof ImageUploadError ? error.message : "Nie udało się przygotować zdjęcia. Spróbuj inny plik.", "error");
        } finally {
            setIsPreparingImage(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isPreparingImage) {
            showToast("Poczekaj, zdjęcie jest jeszcze przygotowywane.", "error");
            return;
        }
        setIsLoading(true);

        try {
            let finalImageUrl = initialData?.imageUrl || "/photo-horizontal.jpg";

            if (imageFile) {
                // Downscaled in the browser first — large phone photos used to fail with HTTP 413.
                finalImageUrl = await uploadImage(imageFile);
            }

            const endpoint = isEditMode ? `/api/admin/hero/${initialData.id}` : "/api/admin/hero";
            const method = isEditMode ? "PUT" : "POST";

            const response = await fetch(endpoint, {
                method: method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title, subtitle, imageUrl: finalImageUrl, layout, imageStyle,
                    showPrimaryButton, primaryButtonText, primaryButtonLink, showZnanyLekarz
                })
            });

            if (response.ok) {
                showToast("Szablon został zapisany pomyślnie!", "success");
                setTimeout(() => {
                    router.push("/admin/dashboard/landing");
                    router.refresh();
                }, 1000);
            } else {
                const data = await response.json().catch(() => null);
                showToast(data?.error || "Błąd podczas zapisywania szablonu do bazy.", "error");
            }
        } catch (error) {
            showToast(error instanceof ImageUploadError ? error.message : "Wystąpił błąd wgrywania zdjęcia lub zapisu.", "error");
        } finally {
            setIsLoading(false);
        }
    };
    return {
        title, setTitle,
        subtitle, setSubtitle,
        layout, setLayout,
        imageStyle, setImageStyle,
        imageFile, handleImageChange, isPreparingImage,
        previewUrl,
        showPrimaryButton, setShowPrimaryButton,
        primaryButtonText, setPrimaryButtonText,
        primaryButtonLink, setPrimaryButtonLink,
        showZnanyLekarz, setShowZnanyLekarz,
        isLoading,
        handleSubmit, toast, hideToast, isEditMode
    }
}