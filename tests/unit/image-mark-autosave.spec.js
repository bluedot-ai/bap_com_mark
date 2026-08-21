jest.mock('@/plugins/storage', () => ({
  _localStorage: {
    space_id: 'space-1',
    task_type: 'img_detection',
    origin: '',
    isCanManage: 'true',
    annotationInfo: '{"id":"task-1","workers":[]}',
    annotation_id: 'annotation-1',
    file: { id: 'file-1' },
    userName: 'tester'
  }
}))
jest.mock('@/api/image.service', () => ({
  getInfo: jest.fn(),
  getImgInfo: jest.fn(),
  saveImgInfo: jest.fn(),
  getImageList: jest.fn(),
  getFilteredImageList: jest.fn(),
  getTag: jest.fn()
}))

import ManualAnnotation from '@/views/image-mark/index.vue'
import { getFilteredImageList, getImgInfo } from '@/api/image.service'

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

  it('loads every page in the selected review filter', async () => {
    getFilteredImageList
      .mockResolvedValueOnce({ data: { data: [{ id: 'file-1' }], total_count: 2 } })
      .mockResolvedValueOnce({ data: { data: [{ id: 'file-2' }], total_count: 2 } })
    const vm = {
      spaceId: 'space-1',
      annotationId: 'annotation-1',
      reviewFilter: { dataWorkspaceId: 'workspace-1', marked: 'False', tags: '' }
    }

    const files = await ManualAnnotation.methods.getFilteredImageList.call(vm)

    expect(files.map(item => item.id)).toEqual(['file-1', 'file-2'])
    expect(getFilteredImageList).toHaveBeenNthCalledWith(2, 'space-1', 'annotation-1', {
      data_workspace_id: 'workspace-1',
      marked: 'False',
      tags: '',
      offset: 1,
      limit: 200
    })
  })

  it('does not request image detail without a file id', () => {
    const vm = {
      points: [],
      scale: 1,
      isEdit: false,
      highlightedShape: '',
      canvasImage: null,
      saveError: null,
      imageList: [],
      fileId: '',
      currentIndex: 1
    }

    ManualAnnotation.methods.getImgInfo.call(vm)

    expect(getImgInfo).not.toHaveBeenCalled()
  })
})
