import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Node } from '@xyflow/react';
import { useWorkflowStore } from '../../store/workflowStore';
import type { ApprovalNodeData } from '../../types/workflow';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  approverRole: z.enum(['Manager', 'HRBP', 'Director', 'Custom']),
  autoApproveThreshold: z.coerce.number().min(0).max(100),
});
type FormData = z.infer<typeof schema>;

const ApprovalNodeForm: React.FC<{ node: Node }> = ({ node }) => {
  const { updateNodeData } = useWorkflowStore();
  const data = node.data as unknown as ApprovalNodeData;
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: data.title,
      approverRole: data.approverRole || 'Manager',
      autoApproveThreshold: data.autoApproveThreshold ?? 80,
    },
  });

  const onSubmit = (values: FormData) => updateNodeData(node.id, values as Partial<ApprovalNodeData>);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">Title *</label>
        <input {...register('title')} className="input-field" />
        {errors.title && <p className="err-msg">{errors.title.message}</p>}
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">Approver Role</label>
        <select {...register('approverRole')} className="input-field">
          <option value="Manager">Manager</option>
          <option value="HRBP">HRBP</option>
          <option value="Director">Director</option>
          <option value="Custom">Custom</option>
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">Auto-Approve Threshold (%)</label>
        <input type="number" min="0" max="100" {...register('autoApproveThreshold')} className="input-field" />
        {errors.autoApproveThreshold && <p className="err-msg">{errors.autoApproveThreshold.message}</p>}
      </div>
      <button type="submit" className="btn-save bg-amber-600 hover:bg-amber-700">Save Changes</button>
    </form>
  );
};

export default ApprovalNodeForm;
