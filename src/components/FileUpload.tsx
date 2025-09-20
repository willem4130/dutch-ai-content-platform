"use client"

import React, { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { cn } from "@/lib/utils"
import { Upload, X, Image, Video, AlertCircle, CheckCircle } from "lucide-react"

interface FileUploadProps {
  onFilesUploaded: (files: Array<{
    file: File
    type: "image" | "video"
    url: string
  }>) => void
  maxFiles?: number
  maxSizePerFile?: number // in bytes
  className?: string
}

interface UploadedFile {
  file: File
  type: "image" | "video"
  url: string
  progress: number
  status: "uploading" | "success" | "error"
  error?: string
}

export function FileUpload({
  onFilesUploaded,
  maxFiles = 5,
  maxSizePerFile = 100 * 1024 * 1024, // 100MB default
  className
}: FileUploadProps) {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [errors, setErrors] = useState<string[]>([])

  const getFileType = (file: File): "image" | "video" | null => {
    if (file.type.startsWith("image/")) return "image"
    if (file.type.startsWith("video/")) return "video"
    return null
  }

  const validateFile = (file: File): string | null => {
    if (file.size > maxSizePerFile) {
      return `Bestand is te groot. Maximum grootte is ${(maxSizePerFile / (1024 * 1024)).toFixed(0)}MB`
    }

    const fileType = getFileType(file)
    if (!fileType) {
      return "Alleen afbeeldingen en video's zijn toegestaan"
    }

    return null
  }

  const simulateUpload = (file: File, fileIndex: number): Promise<void> => {
    return new Promise((resolve, reject) => {
      let progress = 0
      const interval = setInterval(() => {
        progress += Math.random() * 30
        if (progress >= 100) {
          progress = 100
          clearInterval(interval)

          setUploadedFiles(prev =>
            prev.map((f, i) =>
              i === fileIndex
                ? { ...f, progress: 100, status: "success" as const }
                : f
            )
          )
          resolve()
        } else {
          setUploadedFiles(prev =>
            prev.map((f, i) =>
              i === fileIndex
                ? { ...f, progress }
                : f
            )
          )
        }
      }, 200)

      // Simulate potential upload failure (5% chance)
      if (Math.random() < 0.05) {
        setTimeout(() => {
          clearInterval(interval)
          setUploadedFiles(prev =>
            prev.map((f, i) =>
              i === fileIndex
                ? { ...f, status: "error" as const, error: "Upload gefaald. Probeer opnieuw." }
                : f
            )
          )
          reject(new Error("Upload failed"))
        }, 1000)
      }
    })
  }

  const processFiles = useCallback(async (files: File[]) => {
    const newErrors: string[] = []
    const validFiles: File[] = []

    if (uploadedFiles.length + files.length > maxFiles) {
      newErrors.push(`Maximum ${maxFiles} bestanden toegestaan`)
      setErrors(newErrors)
      return
    }

    files.forEach(file => {
      const error = validateFile(file)
      if (error) {
        newErrors.push(`${file.name}: ${error}`)
      } else {
        validFiles.push(file)
      }
    })

    if (newErrors.length > 0) {
      setErrors(newErrors)
      return
    }

    setErrors([])

    const newUploadedFiles: UploadedFile[] = validFiles.map(file => ({
      file,
      type: getFileType(file)!,
      url: URL.createObjectURL(file),
      progress: 0,
      status: "uploading" as const
    }))

    setUploadedFiles(prev => [...prev, ...newUploadedFiles])

    try {
      await Promise.all(
        newUploadedFiles.map((_, index) => {
          const file = validFiles[index]
          if (file) {
            return simulateUpload(file, uploadedFiles.length + index)
          }
          return Promise.resolve()
        })
      )

      // Notify parent component of successful uploads
      const successfulFiles = uploadedFiles
        .concat(newUploadedFiles)
        .filter(f => f.status === "success")
        .map(f => ({
          file: f.file,
          type: f.type,
          url: f.url
        }))

      onFilesUploaded(successfulFiles)

    } catch (error) {
      console.error("File upload error:", error)
    }
  }, [uploadedFiles, maxFiles, maxSizePerFile, onFilesUploaded])

  const onDrop = useCallback((acceptedFiles: File[]) => {
    processFiles(acceptedFiles)
  }, [uploadedFiles.length, processFiles])

  const removeFile = (index: number) => {
    const fileToRemove = uploadedFiles[index]
    if (fileToRemove) {
      URL.revokeObjectURL(fileToRemove.url)
    }

    const newFiles = uploadedFiles.filter((_, i) => i !== index)
    setUploadedFiles(newFiles)

    const successfulFiles = newFiles
      .filter(f => f.status === "success")
      .map(f => ({
        file: f.file,
        type: f.type,
        url: f.url
      }))

    onFilesUploaded(successfulFiles)
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".gif", ".webp"],
      "video/*": [".mp4", ".mov", ".avi", ".mkv", ".webm"]
    },
    multiple: true,
    disabled: uploadedFiles.length >= maxFiles
  })

  return (
    <div className={cn("space-y-ds-4", className)}>
      {errors.length > 0 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <ul className="list-disc list-inside">
              {errors.map((error, index) => (
                <li key={index} className="font-body text-sm">{error}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-lg p-ds-6 text-center cursor-pointer transition-colors",
          isDragActive
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50",
          uploadedFiles.length >= maxFiles && "opacity-50 cursor-not-allowed"
        )}
      >
        <input {...getInputProps()} />

        <div className="flex flex-col items-center space-y-ds-2">
          <Upload className="h-8 w-8 text-muted-foreground" />

          <div>
            <p className="font-body text-sm font-medium">
              {isDragActive
                ? "Laat bestanden hier vallen..."
                : "Sleep bestanden hier of klik om te uploaden"
              }
            </p>
            <p className="font-body text-xs text-muted-foreground mt-1">
              Afbeeldingen en video&apos;s, max {(maxSizePerFile / (1024 * 1024)).toFixed(0)}MB per bestand
            </p>
            <p className="font-body text-xs text-muted-foreground">
              {uploadedFiles.length}/{maxFiles} bestanden geüpload
            </p>
          </div>
        </div>
      </div>

      {uploadedFiles.length > 0 && (
        <div className="space-y-ds-3">
          {uploadedFiles.map((fileData, index) => (
            <div
              key={index}
              className="flex items-center space-x-ds-3 p-ds-3 border rounded-lg bg-card"
            >
              <div className="flex-shrink-0">
                {fileData.type === "image" ? (
                  <Image className="h-6 w-6 text-blue-500" />
                ) : (
                  <Video className="h-6 w-6 text-purple-500" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-body text-sm font-medium truncate">
                  {fileData.file.name}
                </p>
                <p className="font-body text-xs text-muted-foreground">
                  {(fileData.file.size / (1024 * 1024)).toFixed(1)} MB
                </p>

                {fileData.status === "uploading" && (
                  <div className="mt-2">
                    <Progress value={fileData.progress} className="h-2" />
                    <p className="font-body text-xs text-muted-foreground mt-1">
                      {Math.round(fileData.progress)}% geüpload
                    </p>
                  </div>
                )}

                {fileData.status === "error" && (
                  <p className="font-body text-xs text-destructive mt-1">
                    {fileData.error}
                  </p>
                )}
              </div>

              <div className="flex-shrink-0 flex items-center space-x-ds-2">
                {fileData.status === "success" && (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                )}

                {fileData.status === "error" && (
                  <AlertCircle className="h-5 w-5 text-destructive" />
                )}

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeFile(index)}
                  className="h-6 w-6 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}