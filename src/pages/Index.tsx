import { useState } from "react";
import FileUpload from "@/components/FileUpload";
import ClientDashboard, { type ClientRecord } from "@/components/ClientDashboard";
import { parseExcelFile } from "@/lib/parseExcel";
import { toast } from "@/hooks/use-toast";

const Index = () => {
  const [clients, setClients] = useState<ClientRecord[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleFile = async (file: File) => {
    setIsLoading(true);
    try {
      const result = await parseExcelFile(file);
      if (result.length === 0) {
        toast({
          title: "No upcoming expirations",
          description: "No clients have inspections expiring within 30 days.",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }
      setClients(result);
    } catch (err: unknown) {
      toast({
        title: "Error processing file",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
    }
    setIsLoading(false);
  };

  if (clients) {
    return <ClientDashboard clients={clients} onBack={() => setClients(null)} />;
  }

  return <FileUpload onFileSelected={handleFile} isLoading={isLoading} />;
};

export default Index;
