import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Node } from '@xyflow/react';
import { useWorkflowStore } from '../../store/workflowStore';
import type { AutomatedStepNodeData } from '../../types/workflow';
import { getAutomations } from '../../api/mockApi';

type Automation = { id: string; label: string; params: string[] };

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  actionId: z.string().min(1, 'Please select an action'),
  actionParams: z.record(z.string()),
});
type FormData = z.infer<typeof schema>;

const AutomatedStepNodeForm: React.FC<{ node: Node }> = ({ node }) => {
  const { updateNodeData } = useWorkflowStore();
  const data = node.data as unknown as AutomatedStepNodeData;
  const [automations, setAutomations] = useState<Automation[]>([]);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: data.title,
      actionId: data.actionId || '',
      actionParams: data.actionParams || {},
    },
  });

  const selectedActionId = watch('actionId');
  const selectedAction = automations.find((a) => a.id === selectedActionId);

  useEffect(() => {
    getAutomations().then(setAutomations);
  }, []);

  const onSubmit = (values: FormData) => updateNodeData(node.id, values as Partial<AutomatedStepNodeData>);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">Title *</label>
        <input {...register('title')} className="input-field" />
        {errors.title && <p className="err-msg">{errors.title.message}</p>}
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">Action</label>
        <select
          {...register('actionId')}
          onChange={(e) => { setValue('actionId', e.target.value); setValue('actionParams', {}); }}
          className="input-field"
        >
          <option value="">Select Action...</option>
          {automations.map((a) => (
            <option key={a.id} value={a.id}>{a.label}</option>
          ))}
        </select>
        {errors.actionId && <p className="err-msg">{errors.actionId.message}</p>}
      </div>
      {selectedAction && selectedAction.params.length > 0 && (
        <div className="space-y-3 p-3 bg-slate-900 rounded-lg border border-slate-700">
          <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Parameters</p>
          {selectedAction.params.map((param) => (
            <div key={param}>
              <label className="block text-xs font-medium text-slate-400 mb-1 capitalize">{param}</label>
              <input {...register(`actionParams.${param}`)} className="input-field text-xs" />
            </div>
          ))}
        </div>
      )}
      <button type="submit" className="btn-save bg-purple-600 hover:bg-purple-700">Save Changes</button>
    </form>
  );
};

export default AutomatedStepNodeForm;
