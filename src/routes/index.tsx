import { createFileRoute } from "@tanstack/react-router";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import LinkCapture from "@/features/main/link";
import Upload from "@/features/main/upload";
import { PaginationValidator } from "@/lib/validators";
import Library from "@/features/main/library";
export const Route = createFileRoute("/")({
  component: RouteComponent,
  validateSearch: PaginationValidator,
});

function RouteComponent() {
 
  return (
    <div className="overflow-hidden bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-2xl px-6 lg:max-w-7xl flex flex-col justify-center items-center lg:px-8">
        <div className="max-w-4xl w-full py-3 flex gap-2">
          <Tabs defaultValue="library" className="w-full">
            <TabsList>
              <TabsTrigger value="library">Library</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
              <TabsTrigger value="links">Link</TabsTrigger>
              <TabsTrigger value="upload">Upload</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>
            <TabsContent value="library">
              <Library/>
            </TabsContent>
            <TabsContent value="notes">
              <Card>
                <CardHeader>
                  <CardTitle>Overview</CardTitle>
                  <CardDescription>
                    View your key metrics and recent project activity. Track
                    progress across all your active projects.
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm">
                  You have 12 active projects and 3 pending tasks.
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="links">
              <LinkCapture />
            </TabsContent>
            <TabsContent value="upload" forceMount className="data-[state=inactive]:hidden">
              <Upload />
            </TabsContent>
            <TabsContent value="settings">
              <Card>
                <CardHeader>
                  <CardTitle>Settings</CardTitle>
                  <CardDescription>
                    Manage your account preferences and options. Customize your
                    experience to fit your needs.
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-muted-foreground text-sm">
                  Configure notifications, security, and themes.
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
