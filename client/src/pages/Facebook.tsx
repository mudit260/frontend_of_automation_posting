import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createApiClient } from "@/lib/api";
import { useLogger } from "@/lib/logger";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Copy, Image as ImageIcon, Video, Facebook, Check } from "lucide-react";

const postTextSchema = z.object({
  minimal_input: z.string().min(1, "Input text is required"),
});

const postMediaSchema = z.object({
  minimal_input: z.string().min(1, "Input text is required"),
  file: z.instanceof(FileList).refine((files) => files.length > 0, "File is required"),
});

export default function FacebookPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<any>(null);
  const { toast } = useToast();
  const addLog = useLogger((state) => state.addLog);

  const formText = useForm<z.infer<typeof postTextSchema>>({
    resolver: zodResolver(postTextSchema),
    defaultValues: { minimal_input: "" },
  });

  const formImage = useForm<z.infer<typeof postMediaSchema>>({
    resolver: zodResolver(postMediaSchema),
    defaultValues: { minimal_input: "" },
  });

  const formVideo = useForm<z.infer<typeof postMediaSchema>>({
    resolver: zodResolver(postMediaSchema),
    defaultValues: { minimal_input: "" },
  });

  const fileImage = formImage.watch("file");
  const fileVideo = formVideo.watch("file");

  const handlePost = async (endpoint: string, formData: FormData, type: string) => {
    setIsLoading(true);
    setResponse(null);
    try {
      const api = createApiClient();
      const res = await api.post(endpoint, formData);
      
      setResponse(res.data);
      addLog({ type: 'success', platform: 'Facebook', message: `Posted ${type} successfully`, details: res.data });
      toast({ title: "Success", description: `Facebook ${type} posted successfully.` });
    } catch (error: any) {
      addLog({ type: 'error', platform: 'Facebook', message: `Failed to post ${type}`, details: error.message });
      toast({ variant: "destructive", title: "Error", description: error.message || `Failed to post ${type}.` });
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmitText = (values: z.infer<typeof postTextSchema>) => {
    const formData = new FormData();
    formData.append("minimal_input", values.minimal_input);
    handlePost("/facebook/post/text", formData, "text");
    formText.reset();
  };

  const onSubmitImage = (values: z.infer<typeof postMediaSchema>) => {
    const formData = new FormData();
    formData.append("minimal_input", values.minimal_input);
    formData.append("file", values.file[0]);
    handlePost("/facebook/post/image", formData, "image");
    formImage.reset();
  };

  const onSubmitVideo = (values: z.infer<typeof postMediaSchema>) => {
    const formData = new FormData();
    formData.append("minimal_input", values.minimal_input);
    formData.append("file", values.file[0]);
    handlePost("/facebook/post/video", formData, "video");
    formVideo.reset();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
          <Facebook className="w-8 h-8 text-facebook" />
          Facebook Automation
        </h1>
        <p className="text-muted-foreground mt-1">Post updates, photos, and videos to your Facebook Page.</p>
      </div>

      <Tabs defaultValue="text" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-[600px]">
          <TabsTrigger value="text">Post Text</TabsTrigger>
          <TabsTrigger value="image">Post Image</TabsTrigger>
          <TabsTrigger value="video">Post Video</TabsTrigger>
        </TabsList>

        <TabsContent value="text">
          <Card>
            <CardHeader>
              <CardTitle>New Text Post</CardTitle>
              <CardDescription>Simple text update for your followers.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...formText}>
                <form onSubmit={formText.handleSubmit(onSubmitText)} className="space-y-4">
                  <FormField
                    control={formText.control}
                    name="minimal_input"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Your Update</FormLabel>
                        <FormControl>
                          <Textarea placeholder="What's on your mind?" className="min-h-[100px]" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" disabled={isLoading} className="w-full bg-facebook hover:bg-facebook/90 text-white">
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Post Text"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="image">
          <Card>
            <CardHeader>
              <CardTitle>New Photo Post</CardTitle>
              <CardDescription>Share a photo with a caption.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...formImage}>
                <form onSubmit={formImage.handleSubmit(onSubmitImage)} className="space-y-4">
                  <FormField
                    control={formImage.control}
                    name="minimal_input"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Caption</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Describe your photo..." className="min-h-[100px]" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={formImage.control}
                    name="file"
                    render={({ field: { onChange, value, ...field } }) => (
                      <FormItem>
                        <FormLabel>Upload Photo</FormLabel>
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
                  <Button type="submit" disabled={isLoading} className="w-full bg-facebook hover:bg-facebook/90 text-white">
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Post Photo"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="video">
          <Card>
            <CardHeader>
              <CardTitle>New Video Post</CardTitle>
              <CardDescription>Share a video with your audience.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...formVideo}>
                <form onSubmit={formVideo.handleSubmit(onSubmitVideo)} className="space-y-4">
                  <FormField
                    control={formVideo.control}
                    name="minimal_input"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Video Description</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Describe your video..." className="min-h-[100px]" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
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
                  <Button type="submit" disabled={isLoading} className="w-full bg-facebook hover:bg-facebook/90 text-white">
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
