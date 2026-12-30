import { ImageUploadError, prepareImageForUpload, uploadImage } from "@/lib/image-upload";
import {useRouter} from "next/navigation";
import React, {useEffect, useState} from "react";
import {THeroLayout, THeroProps, TImageStyle} from "@/types/hero";
import { saveTemplate } from "@/app/admin/dashboard/landing/template-requests";
import { creatorSections } from "@/app/admin/dashboard/landing/creator-sections";


export const useHeroForm = ({ initialData }: { initialData?: THeroProps }) => {
    const router = useRouter();
    const [error, setError] = useState("");

    const [title, setTitle] = useState(initialData?.title ?? "Prawdziwa zmiana\nzaczyna się od\n*zrozumienia*");
    const [subtitle, setSubtitle] = useState(initialData?.subtitle ?? "...nie od oceniania, ale od uważnego przyjrzenia się temu, co dzieje się tu i teraz.");
    const [layout, setLayout] = useState<THeroLayout>(initialData?.layout ?? "TEXT_LEFT");
    const [imageStyle, setImageStyle] = useState<TImageStyle>(initialData?.imageStyle ?? "HORIZONTAL");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(initialData?.imageUrl || null);
    const [previewUrl, setPreviewUrl] = useState<string>(initialData?.imageUrl || "/photo-horizontal.jpg");
    const [showPrimaryButton, setShowPrimaryButton] = useState<boolean>(initialData?.showPrimaryButton ?? true);
    const [primaryButtonText, setPrimaryButtonText] = useState(initialData?.primaryButtonText ?? "Poznaj moje podejście");
    const [primaryButtonLink, setPrimaryButtonLink] = useState(initialData?.primaryButtonLink ?? "/#o-mnie");
    const [showZnanyLekarz, setShowZnanyLekarz] = useState<boolean>(initialData?.showZnanyLekarz ?? true);

    const [isLoading, setIsLoading] = useState(false);
    const isEditMode = !!initialData?.id;

    const [isPreparingImage, setIsPreparingImage] = useState(false);
    useEffect(() => () => {
        if (previewUrl.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    }, [previewUrl]);

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const input = e.target;
        const file = input.files?.[0];
        // Reset so picking the same file again (e.g. after an error) still fires onChange.
        input.value = "";
        if (!file || isPreparingImage || isLoading) return;

        // Prepare right away (HEIC conversion, downscaling) so problems show up on selection,
        // with a readable message, instead of failing silently on save.
        setIsPreparingImage(true);
        setError("");
        try {
            const prepared = await prepareImageForUpload(file);
            setImageFile(prepared);
            setPreviewUrl(URL.createObjectURL(prepared));
        } catch (error) {
            setError(error instanceof ImageUploadError ? error.message : "Nie udało się przygotować zdjęcia. Wybierz inny plik.");
        } finally {
            setIsPreparingImage(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isPreparingImage || isLoading) return;
        setError("");
        setIsLoading(true);

        try {
            let finalImageUrl = uploadedImageUrl || "/photo-horizontal.jpg";

            if (imageFile) {
                // Downscaled in the browser first — large phone photos used to fail with HTTP 413.
                finalImageUrl = await uploadImage(imageFile);
                setUploadedImageUrl(finalImageUrl);
                setPreviewUrl(finalImageUrl);
                setImageFile(null);
            }

            await saveTemplate("hero", {
                title, subtitle, imageUrl: finalImageUrl, layout, imageStyle,
                showPrimaryButton, primaryButtonText, primaryButtonLink, showZnanyLekarz,
            }, initialData?.id);
            router.push(creatorSections.hero.path);
            router.refresh();
        } catch (error) {
            setError(error instanceof Error ? error.message : "Nie udało się zapisać szablonu.");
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
        handleSubmit, error, isEditMode
    }
}
