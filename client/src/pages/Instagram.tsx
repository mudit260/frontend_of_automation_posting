import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createApiClient } from "@/lib/api";
import { useLogger } from "@/lib/logger";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Copy, Check, Image as ImageIcon, Video, Instagram } from "lucide-react";

const postImageSchema = z.object({
  user_text: z.string().min(1, "Caption text is required"),
  image_url: z.string().optional(),
  file: z.instanceof(FileList).optional(),
}).refine((data) => data.image_url || (data.file && data.file.length > 0), {
  message: "Either Image URL or File upload is required",
  path: ["file"],
});

const postVideoSchema = z.object({
  user_text: z.string().min(1, "Caption text is required"),
  video_url: z.string().optional(),
  file: z.instanceof(FileList).optional(),
}).refine((data) => data.video_url || (data.file && data.file.length > 0), {
  message: "Either Video URL or File upload is required",
  path: ["file"],
});

export default function InstagramPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<any>(null);
  const { toast } = useToast();
  const addLog = useLogger((state) => state.addLog);

  const formImage = useForm<z.infer<typeof postImageSchema>>({
    resolver: zodResolver(postImageSchema),
    defaultValues: { user_text: "", image_url: "" },
  });

  const formVideo = useForm<z.infer<typeof postVideoSchema>>({
    resolver: zodResolver(postVideoSchema),
    defaultValues: { user_text: "", video_url: "" },
  });

  const fileImage = formImage.watch("file");
  const fileVideo = formVideo.watch("file");

  const onSubmitImage = async (values: z.infer<typeof postImageSchema>) => {
    setIsLoading(true);
    setResponse(null);
    try {
      const formData = new FormData();
      formData.append("user_text", values.user_text);
      if (values.file && values.file.length > 0) {
        formData.append("file", values.file[0]);
      } else if (values.image_url) {
        formData.append("image_url", values.image_url);
      }

      const api = createApiClient();
      const res = await api.post("/instagram/post-image", formData);
      
      setResponse(res.data);
      addLog({ type: 'success', platform: 'Instagram', message: 'Posted image successfully', details: res.data });
      toast({ title: "Success", description: "Image posted to Instagram successfully." });
      formImage.reset();
    } catch (error: any) {
      addLog({ type: 'error', platform: 'Instagram', message: 'Failed to post image', details: error.message });
      toast({ variant: "destructive", title: "Error", description: error.message || "Failed to post image." });
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmitVideo = async (values: z.infer<typeof postVideoSchema>) => {
    setIsLoading(true);
    setResponse(null);
    try {
      const formData = new FormData();
      formData.append("user_text", values.user_text);
      if (values.file && values.file.length > 0) {
        formData.append("file", values.file[0]);
      } else if (values.video_url) {
        formData.append("video_url", values.video_url);
      }

      const api = createApiClient();
      const res = await api.post("/instagram/post-video", formData);
      
      setResponse(res.data);
      addLog({ type: 'success', platform: 'Instagram', message: 'Posted video successfully', details: res.data });
      toast({ title: "Success", description: "Video posted to Instagram successfully." });
      formVideo.reset();
    } catch (error: any) {
      addLog({ type: 'error', platform: 'Instagram', message: 'Failed to post video', details: error.message });
      toast({ variant: "destructive", title: "Error", description: error.message || "Failed to post video." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
          <Instagram className="w-8 h-8 text-instagram" />
          Instagram Automation
        </h1>
        <p className="text-muted-foreground mt-1">Post images and reels to your Instagram account.</p>
      </div>

      <Tabs defaultValue="image" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
          <TabsTrigger value="image">Post Image</TabsTrigger>
          <TabsTrigger value="video">Post Video</TabsTrigger>
        </TabsList>

        <TabsContent value="image">
          <Card>
            <CardHeader>
              <CardTitle>New Image Post</CardTitle>
              <CardDescription>Upload an image or provide a URL to post.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...formImage}>
                <form onSubmit={formImage.handleSubmit(onSubmitImage)} className="space-y-4">
                  <FormField
                    control={formImage.control}
                    name="user_text"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Caption Text</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Enter your caption hook..." className="min-h-[100px]" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <FormField
                      control={formImage.control}
                      name="file"
                      render={({ field: { onChange, value, ...field } }) => (
                        <FormItem>
                          <FormLabel>Upload Image</FormLabel>
                          <FormControl>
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
                                <input 
                                  type="file" 
                                  className="hidden" 
                                  accept="image/*"
                                  onChange={(e) => onChange(e.target.files)} 
                                  {...field} 
                                />
                              </label>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={formImage.control}
                      name="image_url"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Or Image URL</FormLabel>
                          <FormControl>
                            <Input placeholder="https://..." {...field} />
                          </FormControl>
                          <FormDescription>URL is ignored if file is uploaded.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Button type="submit" disabled={isLoading} className="w-full bg-instagram hover:bg-instagram/90 text-white">
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Post to Instagram"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="video">
          <Card>
             <CardHeader>
              <CardTitle>New Reel / Video</CardTitle>
              <CardDescription>Upload a video or provide a URL to post a reel.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...formVideo}>
                <form onSubmit={formVideo.handleSubmit(onSubmitVideo)} className="space-y-4">
                  <FormField
                    control={formVideo.control}
                    name="user_text"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Caption Text</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Enter your caption hook..." className="min-h-[100px]" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <FormField
                      control={formVideo.control}
                      name="file"
                      render={({ field: { onChange, value, ...field } }) => (
                        <FormItem>
                          <FormLabel>Upload Video</FormLabel>
                          <FormControl>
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
                                <input 
                                  type="file" 
                                  className="hidden" 
                                  accept="video/*"
                                  onChange={(e) => onChange(e.target.files)} 
                                  {...field} 
                                />
                              </label>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={formVideo.control}
                      name="video_url"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Or Video URL</FormLabel>
                          <FormControl>
                            <Input placeholder="https://..." {...field} />
                          </FormControl>
                          <FormDescription>URL is ignored if file is uploaded.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Button type="submit" disabled={isLoading} className="w-full bg-instagram hover:bg-instagram/90 text-white">
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Post Video"}
                  </Button>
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
