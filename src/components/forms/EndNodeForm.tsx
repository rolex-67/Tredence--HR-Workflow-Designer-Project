import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Node } from '@xyflow/react';
import { useWorkflowStore } from '../../store/workflowStore';
import type { EndNodeData } from '../../types/workflow';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  endMessage: z.string().optional().default(''),
  summaryFlag: z.boolean(),
});
type FormData = z.infer<typeof schema>;

const EndNodeForm: React.FC<{ node: Node }> = ({ node }) => {
  const { updateNodeData } = useWorkflowStore();
  const data = node.data as unknown as EndNodeData;
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: data.title,
      endMessage: data.endMessage || '',
      summaryFlag: data.summaryFlag ?? false,
    },
  });

  const onSubmit = (values: FormData) => updateNodeData(node.id, values as Partial<EndNodeData>);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">Title *</label>
        <input {...register('title')} className="input-field" />
        {errors.title && <p className="err-msg">{errors.title.message}</p>}
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">End Message</label>
        <textarea {...register('endMessage')} placeholder="e.g. Workflow completed successfully." className="input-field min-h-[72px] resize-y" />
      </div>
      <label className="flex items-center gap-3 cursor-pointer p-3 bg-slate-900 rounded-lg border border-slate-700 hover:border-slate-600 transition-colors">
        <input type="checkbox" {...register('summaryFlag')} className="w-4 h-4 rounded border-slate-600 bg-slate-800 accent-red-500" />
        <div>
          <p className="text-sm text-slate-200 font-medium">Generate Summary Report</p>
          <p className="text-[11px] text-slate-500">Attach a workflow summary on completion</p>
        </div>
      </label>
      <button type="submit" className="btn-save bg-red-600 hover:bg-red-700">Save Changes</button>
    </form>
  );
};

export default EndNodeForm;
