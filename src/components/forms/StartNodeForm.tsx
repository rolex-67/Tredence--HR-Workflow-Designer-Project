import React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2 } from 'lucide-react';
import type { Node } from '@xyflow/react';
import { useWorkflowStore } from '../../store/workflowStore';
import type { StartNodeData } from '../../types/workflow';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  metadata: z.array(z.object({ key: z.string().min(1), value: z.string() })),
});
type FormData = z.infer<typeof schema>;

const StartNodeForm: React.FC<{ node: Node }> = ({ node }) => {
  const { updateNodeData } = useWorkflowStore();
  const data = node.data as unknown as StartNodeData;
  const { register, control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { title: data.title, metadata: data.metadata || [] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'metadata' });

  const onSubmit = (values: FormData) => updateNodeData(node.id, values as Partial<StartNodeData>);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">Start Title *</label>
        <input {...register('title')} className="input-field" />
        {errors.title && <p className="err-msg">{errors.title.message}</p>}
      </div>
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-medium text-slate-400">Metadata</label>
          <button type="button" onClick={() => append({ key: '', value: '' })} className="btn-add">
            <Plus size={12} className="mr-1" /> Add Field
          </button>
        </div>
        <div className="space-y-2">
          {fields.map((field, index) => (
            <div key={field.id} className="flex gap-2">
              <input {...register(`metadata.${index}.key`)} placeholder="Key" className="input-field text-xs" />
              <input {...register(`metadata.${index}.value`)} placeholder="Value" className="input-field text-xs" />
              <button type="button" onClick={() => remove(index)} className="text-slate-500 hover:text-red-400 px-1">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
      <button type="submit" className="btn-save bg-green-600 hover:bg-green-700">Save Changes</button>
    </form>
  );
};

export default StartNodeForm;
