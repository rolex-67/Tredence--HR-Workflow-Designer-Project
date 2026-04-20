import React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2 } from 'lucide-react';
import type { Node } from '@xyflow/react';
import { useWorkflowStore } from '../../store/workflowStore';
import type { TaskNodeData } from '../../types/workflow';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional().default(''),
  assignee: z.string().optional().default(''),
  dueDate: z.string().optional().default(''),
  customFields: z.array(z.object({ key: z.string().min(1), value: z.string() })),
});
type FormData = z.infer<typeof schema>;

const TaskNodeForm: React.FC<{ node: Node }> = ({ node }) => {
  const { updateNodeData } = useWorkflowStore();
  const data = node.data as unknown as TaskNodeData;
  const { register, control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: data.title,
      description: data.description || '',
      assignee: data.assignee || '',
      dueDate: data.dueDate || '',
      customFields: data.customFields || [],
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'customFields' });

  const onSubmit = (values: FormData) => updateNodeData(node.id, values as Partial<TaskNodeData>);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">Title *</label>
        <input {...register('title')} className="input-field" />
        {errors.title && <p className="err-msg">{errors.title.message}</p>}
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">Description</label>
        <textarea {...register('description')} className="input-field min-h-[72px] resize-y" />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">Assignee</label>
        <input {...register('assignee')} className="input-field" />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">Due Date</label>
        <input type="date" {...register('dueDate')} className="input-field [color-scheme:dark]" />
      </div>
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-medium text-slate-400">Custom Fields</label>
          <button type="button" onClick={() => append({ key: '', value: '' })} className="btn-add">
            <Plus size={12} className="mr-1" /> Add
          </button>
        </div>
        <div className="space-y-2">
          {fields.map((field, index) => (
            <div key={field.id} className="flex gap-2">
              <input {...register(`customFields.${index}.key`)} placeholder="Key" className="input-field text-xs" />
              <input {...register(`customFields.${index}.value`)} placeholder="Value" className="input-field text-xs" />
              <button type="button" onClick={() => remove(index)} className="text-slate-500 hover:text-red-400 px-1">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
      <button type="submit" className="btn-save bg-blue-600 hover:bg-blue-700">Save Changes</button>
    </form>
  );
};

export default TaskNodeForm;
