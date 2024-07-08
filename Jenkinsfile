def label = "slave-${UUID.randomUUID().toString()}"
podTemplate(label: label, containers: [
 containerTemplate(name: 'docker', image: '10.29.14.107/jsfile/docker:latest', command: 'cat', ttyEnabled: true),
containerTemplate(name: 'kubectl', image: '10.29.14.107/jsfile/cnych/kubectl', command: 'cat', ttyEnabled: true),
containerTemplate(name: 'kubectl', image: '10.29.14.107/jsfile/cnych/kubectl', command: 'cat', ttyEnabled: true)
], serviceAccount: 'jenkins', volumes: [
  hostPathVolume(mountPath: '/var/run/docker.sock', hostPath: '/var/run/docker.sock')
]) {
  node(label) {
    def myRepo = checkout scm
    def gitCommit = myRepo.GIT_COMMIT
    def gitBranch = myRepo.GIT_BRANCH

    
    stage('构建 Docker 镜像') 
 {

          container('docker') {
          echo "1. 构建 Docker 镜像阶段"
sh '''        
      
        set -ex
        image_name="10.70.12.140:31749/dap-test/dap-com-mark"
        docker login -u admin -p Harbor12345 10.70.12.140:31749
        docker build -t ${image_name}:${BUILD_ID} .
        docker push  ${image_name}:${BUILD_ID}
        echo "镜像上传成功"  
 '''
          }
          
}
    stage('运行 Kubectl') {
      withCredentials([file(credentialsId: 'kubeconfig-dap-test', variable: 'KUBECONFIG')]) {
        container('kubectl') {
          sh 'mkdir -p /root/.kube && cp ${KUBECONFIG} /root/.kube/config'
          echo "更新应用"
          sh '''
        ns=dap-system
        image_name="10.70.12.140:31749/dap-test/dap-com-mark"
kubectl -n ${ns} set image deployment/dap-com-mark dap-com-mark=${image_name}:${BUILD_ID} --insecure-skip-tls-verify && kubectl -n ${ns} rollout status deployment/dap-com-mark --insecure-skip-tls-verify 
           '''
          echo "部署成功"
        }
      }
    }
  }
}
