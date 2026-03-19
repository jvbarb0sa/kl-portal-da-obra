-- Remove user_roles for accounts to be deleted
DELETE FROM public.user_roles WHERE user_id IN (
  'c04a01b3-5e26-4232-aeb6-1a76a7ef22c0',
  '0c016fe4-ae8e-4390-bec8-f461c3f4de50',
  'ec9aa191-33aa-4fda-9b20-7abed15c6a07',
  'f66ed34a-8e21-4cb0-a2ee-cb4e3c2acb2a'
);

-- Remove profiles for accounts to be deleted
DELETE FROM public.profiles WHERE id IN (
  'c04a01b3-5e26-4232-aeb6-1a76a7ef22c0',
  '0c016fe4-ae8e-4390-bec8-f461c3f4de50',
  'ec9aa191-33aa-4fda-9b20-7abed15c6a07',
  'f66ed34a-8e21-4cb0-a2ee-cb4e3c2acb2a'
);

-- Delete auth users
DELETE FROM auth.users WHERE id IN (
  'c04a01b3-5e26-4232-aeb6-1a76a7ef22c0',
  '0c016fe4-ae8e-4390-bec8-f461c3f4de50',
  'ec9aa191-33aa-4fda-9b20-7abed15c6a07',
  'f66ed34a-8e21-4cb0-a2ee-cb4e3c2acb2a'
);