jest.mock('@/plugins/storage', () => ({
  _localStorage: {
    space_id: 'space-1',
    task_type: 'img_detection',
    origin: '',
    isCanManage: 'true',
    annotationInfo: '{"id":"task-1","workers":[]}',
    annotation_id: 'annotation-1',
    file: '{"id":"file-1"}',
    userName: 'tester'
  }
}))
jest.mock('@/api/image.service', () => ({
  getInfo: jest.fn(),
  getImgInfo: jest.fn(),
  saveImgInfo: jest.fn(),
  getImageList: jest.fn(),
  getTag: jest.fn()
}))

import ManualAnnotation from '@/views/image-mark/index.vue'

function createVm(saveImgInfo) {
  const vm = {
    ...ManualAnnotation.data.call({ $t: value => value }),
    isCanOperate: true,
    saveImgInfo,
    showSaveError: jest.fn()
  }
  vm.flushAutoSave = ManualAnnotation.methods.flushAutoSave.bind(vm)
  vm.markDirty = ManualAnnotation.methods.markDirty.bind(vm)
  return vm
}

describe('production manual annotation autosave', () => {
  it('serializes saves when another edit happens during a request', async () => {
    jest.useFakeTimers()
    let finishFirst
    const saveImgInfo = jest.fn()
      .mockImplementationOnce(() => new Promise((resolve) => { finishFirst = resolve }))
      .mockResolvedValueOnce()
    const vm = createVm(saveImgInfo)

    vm.markDirty()
    jest.advanceTimersByTime(800)
    await Promise.resolve()
    await Promise.resolve()
    expect(saveImgInfo).toHaveBeenCalledTimes(1)

    vm.markDirty()
    jest.advanceTimersByTime(800)
    await Promise.resolve()
    await Promise.resolve()
    expect(saveImgInfo).toHaveBeenCalledTimes(1)

    finishFirst()
    await vm.saveQueue
    expect(saveImgInfo).toHaveBeenCalledTimes(2)
    expect(vm.isEdit).toBe(false)
  })
})
