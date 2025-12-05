import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createApiClient } from "@/lib/api";
import { useLogger } from "@/lib/logger";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Copy, Image as ImageIcon, Video, FileText, Layers, Linkedin, Check } from "lucide-react";

const commonSchema = {
  topic: z.string().min(1, "Topic is required"),
};

const postImageSchema = z.object({
  ...commonSchema,
  image_url: z.string().optional(),
  image: z.instanceof(FileList).optional(),
}).refine((data) => data.image_url || (data.image && data.image.length > 0), {
  message: "Either Image URL or File upload is required",
  path: ["image"],
});

const postVideoSchema = z.object({
  ...commonSchema,
  video_url: z.string().optional(),
  video: z.instanceof(FileList).optional(),
}).refine((data) => data.video_url || (data.video && data.video.length > 0), {
  message: "Either Video URL or File upload is required",
  path: ["video"],
});

const postArticleSchema = z.object({
  ...commonSchema,
  image_url: z.string().optional(),
  image: z.instanceof(FileList).optional(),
});

const postCarouselSchema = z.object({
  ...commonSchema,
  image_urls: z.string().optional(),
  images: z.instanceof(FileList).optional(),
}).refine((data) => data.image_urls || (data.images && data.images.length > 0), {
  message: "Either Image URLs or File uploads are required",
  path: ["images"],
});

export default function LinkedInPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<any>(null);
  const { toast } = useToast();
  const addLog = useLogger((state) => state.addLog);

  const formImage = useForm({
    resolver: zodResolver(postImageSchema),
    defaultValues: { topic: "", image_url: "", image: undefined },
  });
  const formVideo = useForm({
    resolver: zodResolver(postVideoSchema),
    defaultValues: { topic: "", video_url: "", video: undefined },
  });
  const formArticle = useForm({
    resolver: zodResolver(postArticleSchema),
    defaultValues: { topic: "", image_url: "", image: undefined },
  });
  const formCarousel = useForm({
    resolver: zodResolver(postCarouselSchema),
    defaultValues: { topic: "", image_urls: "", images: undefined },
  });

  const fileImage = formImage.watch("image");
  const fileVideo = formVideo.watch("video");
  const fileArticle = formArticle.watch("image");
  const fileCarousel = formCarousel.watch("images");

  const handlePost = async (endpoint: string, formData: FormData, type: string) => {
    setIsLoading(true);
    setResponse(null);
    try {
      const api = createApiClient();
      const res = await api.post(endpoint, formData);
      
      setResponse(res.data);
      addLog({ type: 'success', platform: 'LinkedIn', message: `Posted ${type} successfully`, details: res.data });
      toast({ title: "Success", description: `LinkedIn ${type} posted successfully.` });
    } catch (error: any) {
      addLog({ type: 'error', platform: 'LinkedIn', message: `Failed to post ${type}`, details: error.message });
      toast({ variant: "destructive", title: "Error", description: error.message || `Failed to post ${type}.` });
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmitImage = (values: any) => {
    const formData = new FormData();
    formData.append("topic", values.topic);
    if (values.image?.length) formData.append("image", values.image[0]);
    else if (values.image_url) formData.append("image_url", values.image_url);
    handlePost("/linkedin/post-image", formData, "image");
    formImage.reset();
  };

  const onSubmitVideo = (values: any) => {
    const formData = new FormData();
    formData.append("topic", values.topic);
    if (values.video?.length) formData.append("video", values.video[0]);
    else if (values.video_url) formData.append("video_url", values.video_url);
    handlePost("/linkedin/post-video", formData, "video");
    formVideo.reset();
  };

  const onSubmitArticle = (values: any) => {
    const formData = new FormData();
    formData.append("topic", values.topic);
    if (values.image?.length) formData.append("image", values.image[0]);
    else if (values.image_url) formData.append("image_url", values.image_url);
    handlePost("/linkedin/post-article", formData, "article");
    formArticle.reset();
  };

  const onSubmitCarousel = (values: any) => {
    const formData = new FormData();
    formData.append("topic", values.topic);
    if (values.images?.length) {
      Array.from(values.images as FileList).forEach((file: any) => formData.append("images", file));
    } else if (values.image_urls) {
      formData.append("image_urls", values.image_urls);
    }
    handlePost("/linkedin/post-carousel", formData, "carousel");
    formCarousel.reset();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
          <Linkedin className="w-8 h-8 text-linkedin" />
          LinkedIn Automation
        </h1>
        <p className="text-muted-foreground mt-1">Publish professional content, articles, and carousels.</p>
      </div>

      <Tabs defaultValue="image" className="w-full">
        <TabsList className="grid w-full grid-cols-4 max-w-[800px]">
          <TabsTrigger value="image">Image Post</TabsTrigger>
          <TabsTrigger value="video">Video Post</TabsTrigger>
          <TabsTrigger value="article">Article</TabsTrigger>
          <TabsTrigger value="carousel">Carousel</TabsTrigger>
        </TabsList>

        {/* Image Tab */}
        <TabsContent value="image">
          <Card>
            <CardHeader><CardTitle>Image Post</CardTitle><CardDescription>Share an image with a professional update.</CardDescription></CardHeader>
            <CardContent>
              <Form {...formImage}>
                <form onSubmit={formImage.handleSubmit(onSubmitImage)} className="space-y-4">
                  <FormField control={formImage.control} name="topic" render={({ field }) => (
                    <FormItem><FormLabel>Topic</FormLabel><FormControl><Input placeholder="e.g., AI in Business" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={formImage.control} name="image" render={({ field: { onChange, value, ...field } }) => (
                      <FormItem><FormLabel>Upload Image</FormLabel><FormControl>
                        <div className="flex items-center justify-center w-full">
                          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                            {fileImage && fileImage.length > 0 ? (
                              <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
                                <Check className="w-8 h-8 mb-2 text-green-500" />
                                <p className="text-sm text-green-600 font-medium truncate max-w-full">{fileImage[0].name}</p>
                                <p className="text-xs text-muted-foreground mt-1">Click to change</p>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <ImageIcon className="w-8 h-8 mb-2 text-muted-foreground" />
                                <p className="text-sm text-muted-foreground">Click to upload</p>
                              </div>
                            )}
                            <input type="file" className="hidden" accept="image/*" onChange={(e) => onChange(e.target.files)} {...field} />
                          </label>
                        </div>
                      </FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={formImage.control} name="image_url" render={({ field }) => (
                      <FormItem><FormLabel>Or Image URL</FormLabel><FormControl><Input placeholder="https://..." {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                  <Button type="submit" disabled={isLoading} className="w-full bg-linkedin hover:bg-linkedin/90 text-white">{isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Publish Image Post"}</Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Video Tab */}
        <TabsContent value="video">
          <Card>
             <CardHeader><CardTitle>Video Post</CardTitle><CardDescription>Share a native video.</CardDescription></CardHeader>
             <CardContent>
              <Form {...formVideo}>
                <form onSubmit={formVideo.handleSubmit(onSubmitVideo)} className="space-y-4">
                  <FormField control={formVideo.control} name="topic" render={({ field }) => (
                    <FormItem><FormLabel>Topic</FormLabel><FormControl><Input placeholder="e.g., Future of Work" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                   <div className="grid grid-cols-2 gap-4">
                    <FormField control={formVideo.control} name="video" render={({ field: { onChange, value, ...field } }) => (
                      <FormItem><FormLabel>Upload Video</FormLabel><FormControl>
                        <div className="flex items-center justify-center w-full">
                          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                            {fileVideo && fileVideo.length > 0 ? (
                              <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
                                <Check className="w-8 h-8 mb-2 text-green-500" />
                                <p className="text-sm text-green-600 font-medium truncate max-w-full">{fileVideo[0].name}</p>
                                <p className="text-xs text-muted-foreground mt-1">Click to change</p>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <Video className="w-8 h-8 mb-2 text-muted-foreground" />
                                <p className="text-sm text-muted-foreground">Click to upload</p>
                              </div>
                            )}
                            <input type="file" className="hidden" accept="video/*" onChange={(e) => onChange(e.target.files)} {...field} />
                          </label>
                        </div>
                      </FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={formVideo.control} name="video_url" render={({ field }) => (
                      <FormItem><FormLabel>Or Video URL</FormLabel><FormControl><Input placeholder="https://..." {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                  <Button type="submit" disabled={isLoading} className="w-full bg-linkedin hover:bg-linkedin/90 text-white">{isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Publish Video Post"}</Button>
                </form>
              </Form>
             </CardContent>
          </Card>
        </TabsContent>

        {/* Article Tab */}
        <TabsContent value="article">
          <Card>
             <CardHeader><CardTitle>Write Article</CardTitle><CardDescription>Publish a long-form article.</CardDescription></CardHeader>
             <CardContent>
              <Form {...formArticle}>
                <form onSubmit={formArticle.handleSubmit(onSubmitArticle)} className="space-y-4">
                  <FormField control={formArticle.control} name="topic" render={({ field }) => (
                    <FormItem><FormLabel>Article Topic</FormLabel><FormControl><Input placeholder="e.g., Deep dive on Digital Transformation" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                   <div className="grid grid-cols-2 gap-4">
                    <FormField control={formArticle.control} name="image" render={({ field: { onChange, value, ...field } }) => (
                      <FormItem><FormLabel>Header Image (Optional)</FormLabel><FormControl>
                        <div className="flex items-center justify-center w-full">
                          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                            {fileArticle && fileArticle.length > 0 ? (
                              <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
                                <Check className="w-8 h-8 mb-2 text-green-500" />
                                <p className="text-sm text-green-600 font-medium truncate max-w-full">{fileArticle[0].name}</p>
                                <p className="text-xs text-muted-foreground mt-1">Click to change</p>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <ImageIcon className="w-8 h-8 mb-2 text-muted-foreground" />
                                <p className="text-sm text-muted-foreground">Click to upload</p>
                              </div>
                            )}
                            <input type="file" className="hidden" accept="image/*" onChange={(e) => onChange(e.target.files)} {...field} />
                          </label>
                        </div>
                      </FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={formArticle.control} name="image_url" render={({ field }) => (
                      <FormItem><FormLabel>Or Image URL</FormLabel><FormControl><Input placeholder="https://..." {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                  <Button type="submit" disabled={isLoading} className="w-full bg-linkedin hover:bg-linkedin/90 text-white">{isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Publish Article"}</Button>
                </form>
              </Form>
             </CardContent>
          </Card>
        </TabsContent>

        {/* Carousel Tab */}
        <TabsContent value="carousel">
           <Card>
             <CardHeader><CardTitle>Carousel Document</CardTitle><CardDescription>Share a PDF or multiple images as a slide show.</CardDescription></CardHeader>
             <CardContent>
              <Form {...formCarousel}>
                <form onSubmit={formCarousel.handleSubmit(onSubmitCarousel)} className="space-y-4">
                  <FormField control={formCarousel.control} name="topic" render={({ field }) => (
                    <FormItem><FormLabel>Topic</FormLabel><FormControl><Input placeholder="e.g., Top 5 Business Insights" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                   <div className="grid grid-cols-2 gap-4">
                    <FormField control={formCarousel.control} name="images" render={({ field: { onChange, value, ...field } }) => (
                      <FormItem><FormLabel>Upload Images</FormLabel><FormControl>
                        <div className="flex items-center justify-center w-full">
                          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                            {fileCarousel && fileCarousel.length > 0 ? (
                              <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
                                <Check className="w-8 h-8 mb-2 text-green-500" />
                                <p className="text-sm text-green-600 font-medium truncate max-w-full">{fileCarousel.length} files selected</p>
                                <p className="text-xs text-muted-foreground mt-1">Click to change</p>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <Layers className="w-8 h-8 mb-2 text-muted-foreground" />
                                <p className="text-sm text-muted-foreground">Click to upload</p>
                              </div>
                            )}
                            <input type="file" multiple className="hidden" accept="image/*" onChange={(e) => onChange(e.target.files)} {...field} />
                          </label>
                        </div>
                      </FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={formCarousel.control} name="image_urls" render={({ field }) => (
                      <FormItem><FormLabel>Or Image URLs (comma separated)</FormLabel><FormControl><Input placeholder="url1, url2, ..." {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                  <Button type="submit" disabled={isLoading} className="w-full bg-linkedin hover:bg-linkedin/90 text-white">{isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Publish Carousel"}</Button>
                </form>
              </Form>
             </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
       {response && (
        <Card className="border-green-200 bg-green-50/50 dark:bg-green-900/10 dark:border-green-900">
          <CardHeader className="flex flex-row items-center justify-between py-3">
            <CardTitle className="text-sm font-medium text-green-700 dark:text-green-400">API Response</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigator.clipboard.writeText(JSON.stringify(response, null, 2))}>
              <Copy className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <pre className="text-xs overflow-auto max-h-[200px] p-2 rounded bg-background border">
              {JSON.stringify(response, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
