import axios from 'axios';

const handleFileObjectToBuffer = ({ file }) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsArrayBuffer(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  })
}

const uploadToS3 = ({ url, buffer, type, onProgress, onSuccess, onError, name }) => {
  return axios({
    method: 'PUT',
    url,
    data: buffer,
    headers: { 'Content-Type': type },
    onUploadProgress: ({ loaded, total }) => (onProgress && onProgress({ percent: (loaded / total) * 100 }))
  })
    .then(() => (onSuccess && onSuccess({
      url: url.split(/[?#]/)[0],
      name
    })))
    .catch((error) => (onError && onError(error)));
};

const getPresignedURL = ({ name, type, url }) => {
  return axios({
    method: 'POST',
    url,
    data: {
      file_list: JSON.stringify([
        {
          file_name: name,
          content_type: type
        }
      ])
    }
  })
    .then(({ data }) => {
      const { urls } = data || {};

      if (!urls || !urls.length) {
        throw new Error('Presigned URL not found');
      }
      return { presignedUrl: urls[0] };
    });
};

export default ({ file, onError, onProgress, onSuccess, url }) => {
  const { type } = file;
  const name = file.name || `file_${Date.now()}.${type.split('/')[1]}`

  Promise.all([
    getPresignedURL({ name, type, url }),
    handleFileObjectToBuffer({ file })
  ])
    .then(([{ presignedUrl }, buffer]) => {
      const { url } = presignedUrl || {};

      uploadToS3({
        url,
        buffer,
        type,
        onProgress,
        onError,
        onSuccess,
        name
      });
    })
    .catch((error) => onError(error));
}
