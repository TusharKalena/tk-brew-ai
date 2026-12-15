import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Edit2, Plus, Search, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { TopicBadge } from "@/components/shared/TopicBadge";
import { EmptyState } from "@/components/shared/EmptyState";
import { useKnowledgeBase, useKnowledgeMutations } from "@/hooks/use-api-queries";
import { formatDate } from "@/utils/format";
import { titleCase } from "@/utils/format";
import type { KnowledgeEntry, KnowledgeEntryInput, KnowledgeTopic } from "@/types/api";
import { KNOWLEDGE_TOPICS } from "@/types/api";

export const Route = createFileRoute("/knowledge-base")({
  component: KnowledgeBasePage,
  head: () => ({ meta: [{ title: "Knowledge Base — Daily Brew AI" }] }),
});

function KnowledgeBasePage() {
  const { data: kb, isLoading } = useKnowledgeBase();
  const { create, update, remove } = useKnowledgeMutations();

  const [searchQuery, setSearchQuery] = useState("");
  const [topicFilter, setTopicFilter] = useState<KnowledgeTopic | "all">("all");
  const [selectedEntry, setSelectedEntry] = useState<KnowledgeEntry | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [createMode, setCreateMode] = useState(false);

  const [formTopic, setFormTopic] = useState<KnowledgeTopic>("storage");
  const [formContent, setFormContent] = useState("");

  const entries = kb?.entries ?? [];
  const filtered = entries.filter((entry) => {
    const matchesSearch = searchQuery
      ? entry.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.id.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    const matchesTopic = topicFilter === "all" || entry.topic === topicFilter;
    return matchesSearch && matchesTopic;
  });

  const startCreate = () => {
    setCreateMode(true);
    setEditMode(false);
    setSelectedEntry(null);
    setFormTopic("storage");
    setFormContent("");
  };

  const startEdit = (entry: KnowledgeEntry) => {
    setEditMode(true);
    setCreateMode(false);
    setSelectedEntry(entry);
    setFormTopic(entry.topic);
    setFormContent(entry.content);
  };

  const cancelEdit = () => {
    setEditMode(false);
    setCreateMode(false);
    setFormTopic("storage");
    setFormContent("");
  };

  const handleSave = async () => {
    if (!formContent.trim() || formContent.length < 20) {
      toast.error("Content must be at least 20 characters");
      return;
    }

    const input: KnowledgeEntryInput = { topic: formTopic, content: formContent.trim() };

    try {
      if (createMode) {
        await create.mutateAsync(input);
        toast.success("Entry created successfully");
        setCreateMode(false);
      } else if (editMode && selectedEntry) {
        await update.mutateAsync({ id: selectedEntry.id, body: input });
        toast.success("Entry updated successfully");
        setEditMode(false);
        setSelectedEntry(null);
      }
      setFormContent("");
    } catch (error) {
      toast.error("Failed to save entry");
    }
  };

  const handleDelete = async (entry: KnowledgeEntry) => {
    if (!confirm(`Delete entry ${entry.id}?`)) return;
    try {
      await remove.mutateAsync(entry.id);
      toast.success("Entry deleted");
      if (selectedEntry?.id === entry.id) {
        setSelectedEntry(null);
        setEditMode(false);
      }
    } catch {
      toast.error("Failed to delete entry");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Knowledge Base</h1>
          <p className="mt-0.5 text-sm text-gray-500">Manage knowledge entries for Brew Buddy AI</p>
        </div>
        <Button className="bg-[#3d2817] hover:bg-[#5a3a24]" onClick={startCreate}>
          <Plus className="mr-1.5 h-4 w-4" />
          Add Entry
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Left: List */}
        <div className="lg:col-span-2">
          <Card className="border border-gray-200 bg-white shadow-sm">
            <CardContent className="p-4">
              {/* Filters */}
              <div className="mb-4 space-y-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    className="pl-9"
                    placeholder="Search entries..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Select
                  value={topicFilter}
                  onValueChange={(v) => setTopicFilter(v as KnowledgeTopic | "all")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Topics</SelectItem>
                    {KNOWLEDGE_TOPICS.map((topic) => (
                      <SelectItem key={topic} value={topic}>
                        {titleCase(topic)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Entries List */}
              {isLoading ? (
                <div className="space-y-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-20 animate-pulse rounded-lg bg-gray-100" />
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <EmptyState
                  icon={BookOpen}
                  title="No entries found"
                  description="Try adjusting your filters"
                />
              ) : (
                <div className="max-h-[600px] space-y-2 overflow-y-auto">
                  {filtered.map((entry) => (
                    <div
                      key={entry.id}
                      onClick={() => {
                        setSelectedEntry(entry);
                        setEditMode(false);
                        setCreateMode(false);
                      }}
                      className={`cursor-pointer rounded-lg border p-3 transition-colors ${
                        selectedEntry?.id === entry.id
                          ? "border-[#b8956a] bg-[#b8956a]/5"
                          : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold text-gray-600">
                          {entry.id}
                        </span>
                        <TopicBadge topic={entry.topic} size="sm" />
                      </div>
                      <p className="line-clamp-2 text-xs text-gray-700">{entry.content}</p>
                      <p className="mt-1 text-[10px] text-gray-400">
                        Updated {formatDate(entry.updated_at)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Detail/Editor */}
        <div className="lg:col-span-3">
          <Card className="border border-gray-200 bg-white shadow-sm">
            <CardContent className="p-6">
              {createMode || editMode ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-800">
                      {createMode ? "Create New Entry" : "Edit Entry"}
                    </h3>
                    <Button variant="ghost" size="icon" onClick={cancelEdit}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <div>
                    <Label htmlFor="topic">Topic</Label>
                    <Select
                      value={formTopic}
                      onValueChange={(v) => setFormTopic(v as KnowledgeTopic)}
                    >
                      <SelectTrigger id="topic" className="mt-1.5">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {KNOWLEDGE_TOPICS.map((topic) => (
                          <SelectItem key={topic} value={topic}>
                            {titleCase(topic)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="content">Content</Label>
                    <Textarea
                      id="content"
                      className="mt-1.5 min-h-[300px]"
                      placeholder="Enter knowledge base content..."
                      value={formContent}
                      onChange={(e) => setFormContent(e.target.value)}
                    />
                    <p className="mt-1 text-xs text-gray-500">
                      {formContent.length} characters (minimum 20)
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" onClick={cancelEdit}>
                      Cancel
                    </Button>
                    <Button
                      className="bg-[#3d2817] hover:bg-[#5a3a24]"
                      onClick={handleSave}
                      disabled={create.isPending || update.isPending || formContent.length < 20}
                    >
                      {create.isPending || update.isPending ? "Saving..." : "Save Entry"}
                    </Button>
                  </div>
                </div>
              ) : selectedEntry ? (
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-gray-700">
                          {selectedEntry.id}
                        </span>
                        <TopicBadge topic={selectedEntry.topic} />
                      </div>
                      <p className="mt-0.5 text-xs text-gray-500">
                        Last updated {formatDate(selectedEntry.updated_at)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => startEdit(selectedEntry)}>
                        <Edit2 className="mr-1.5 h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        onClick={() => handleDelete(selectedEntry)}
                      >
                        <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                        Delete
                      </Button>
                    </div>
                  </div>

                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                    <p className="whitespace-pre-wrap text-sm text-gray-700">
                      {selectedEntry.content}
                    </p>
                  </div>
                </div>
              ) : (
                <EmptyState
                  icon={BookOpen}
                  title="Select an entry"
                  description="Click an entry from the list to view details, or create a new one."
                  action={{ label: "Create Entry", onClick: startCreate }}
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
